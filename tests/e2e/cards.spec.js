import { expect, test } from '@playwright/test';

async function createImageCard(page) {
  await page.locator('[data-action="add-card"]').click();
  await page.locator('[data-template-type="image"]').click();
  return page.locator('.canvas-card.is-selected');
}

test('creates a selected card at viewport center', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const expectedCenter = await page.evaluate(() => {
    const viewport = window.__canvasApp.getState().viewport;
    const rect = document
      .querySelector('[data-testid="canvas-viewport"]')
      .getBoundingClientRect();
    return {
      x: (rect.width / 2 - viewport.panX) / viewport.zoom,
      y: (rect.height / 2 - viewport.panY) / viewport.zoom,
    };
  });

  await page.locator('[data-action="add-card"]').click();
  await page.locator('[data-template-type="basic"]').click();

  await expect(page.locator('.canvas-card')).toHaveCount(3);
  const result = await page.evaluate(() => {
    const selection = window.__canvasApp.getSelection();
    const card = window.__canvasApp.getState().cards.find((item) => item.id === selection?.id);
    return { selection, card };
  });

  expect(result.selection?.type).toBe('card');
  expect(result.card?.type).toBe('basic');
  expect(result.card.x + result.card.width / 2).toBeCloseTo(expectedCenter.x, 1);
  expect(result.card.y + result.card.height / 2).toBeCloseTo(expectedCenter.y, 1);
});

test('drags a card in world coordinates and raises z-index', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const before = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  const toolbarBox = await page
    .locator('[data-card-id="card-welcome"] .card-toolbar')
    .boundingBox();

  await page.mouse.move(toolbarBox.x + 30, toolbarBox.y + 15);
  await page.mouse.down();
  await page.mouse.move(toolbarBox.x + 110, toolbarBox.y + 65);
  await page.mouse.up();

  const result = await page.evaluate(() => {
    const cards = window.__canvasApp.getState().cards;
    return {
      card: cards.find((item) => item.id === 'card-welcome'),
      highestZIndex: Math.max(...cards.map((item) => item.zIndex)),
    };
  });

  const zoom = await page.evaluate(() => window.__canvasApp.getState().viewport.zoom);
  expect(result.card.x - before.x).toBeCloseTo(80 / zoom, 1);
  expect(result.card.y - before.y).toBeCloseTo(50 / zoom, 1);
  expect(result.card.zIndex).toBe(result.highestZIndex);
});

test('finishes a drag once on lost capture or blur and allows the next drag', async ({ page }) => {
  await page.addInitScript(() => {
    const clone = window.structuredClone.bind(window);
    window.__cardDragHistoryCount = 0;
    window.structuredClone = (value, options) => {
      if (
        value?.entity === 'card' &&
        value.id === 'card-welcome' &&
        value.before &&
        value.after
      ) {
        window.__cardDragHistoryCount += 1;
      }
      return clone(value, options);
    };
  });
  await page.goto('/infinite-canvas.html');

  const dragCard = async (dx, dy, finish) => {
    const box = await page
      .locator('[data-card-id="card-welcome"] .card-toolbar')
      .boundingBox();
    await page.evaluate(() => {
      document.addEventListener(
        'pointerdown',
        (event) => {
          window.__cardDragPointerId = event.pointerId;
        },
        { capture: true, once: true },
      );
    });
    await page.mouse.move(box.x + 30, box.y + 15);
    await page.mouse.down();
    await page.mouse.move(box.x + 30 + dx, box.y + 15 + dy);
    await page.evaluate((eventType) => {
      if (eventType === 'blur') {
        window.dispatchEvent(new Event('blur'));
        return;
      }
      document
        .querySelector('.canvas-card[data-card-id="card-welcome"]')
        .dispatchEvent(
          new PointerEvent('lostpointercapture', {
            bubbles: true,
            pointerId: window.__cardDragPointerId,
          }),
        );
    }, finish);
  };

  const before = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  await dragCard(40, 20, 'lostpointercapture');
  expect(await page.evaluate(() => window.__cardDragHistoryCount)).toBe(1);
  await page.mouse.up();
  expect(await page.evaluate(() => window.__cardDragHistoryCount)).toBe(1);

  const afterLostCapture = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  expect(afterLostCapture.x).toBeGreaterThan(before.x);

  await dragCard(35, 25, 'blur');
  expect(await page.evaluate(() => window.__cardDragHistoryCount)).toBe(2);
  await page.mouse.up();
  expect(await page.evaluate(() => window.__cardDragHistoryCount)).toBe(2);

  const afterBlur = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  expect(afterBlur.x).toBeGreaterThan(afterLostCapture.x);
  expect(afterBlur.y).toBeGreaterThan(afterLostCapture.y);
});

test('updates only connections related to the dragged card', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await page.evaluate(() => {
    const workspace = window.__canvasApp.getState();
    const third = structuredClone(workspace.cards[0]);
    third.id = 'card-third';
    third.x = 1100;
    third.y = 220;
    const fourth = structuredClone(workspace.cards[1]);
    fourth.id = 'card-fourth';
    fourth.x = 1450;
    fourth.y = 520;
    workspace.cards.push(third, fourth);
    workspace.connections.push({
      id: 'connection-unrelated',
      from: third.id,
      to: fourth.id,
      color: 'red',
    });
    window.__canvasApp.replaceState(workspace);
    window.__unrelatedConnectionPath = document.querySelector(
      '[data-connection-id="connection-unrelated"]',
    );
    window.__relatedConnectionPathBefore = document
      .querySelector('[data-connection-id="connection-welcome"]')
      .getAttribute('d');
  });

  const toolbarBox = await page
    .locator('[data-card-id="card-welcome"] .card-toolbar')
    .boundingBox();
  await page.mouse.move(toolbarBox.x + 30, toolbarBox.y + 15);
  await page.mouse.down();
  await page.mouse.move(toolbarBox.x + 110, toolbarBox.y + 65);
  await page.mouse.up();

  const result = await page.evaluate(() => ({
    unrelatedPathPreserved:
      window.__unrelatedConnectionPath ===
      document.querySelector('[data-connection-id="connection-unrelated"]'),
    relatedPathChanged:
      window.__relatedConnectionPathBefore !==
      document.querySelector('[data-connection-id="connection-welcome"]').getAttribute('d'),
  }));
  expect(result.unrelatedPathPreserved).toBe(true);
  expect(result.relatedPathChanged).toBe(true);
});

test('replaceState clears selection and history', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await page.locator('[data-action="add-card"]').click();
  await page.locator('[data-template-type="basic"]').click();
  await expect(page.locator('[data-action="undo"]')).toBeEnabled();

  const result = await page.evaluate(() => {
    const selectedId = window.__canvasApp.getSelection().id;
    const replacement = window.__canvasApp.getState();
    replacement.cards = replacement.cards.filter((card) => card.id !== selectedId);
    replacement.connections = replacement.connections.filter(
      (connection) => connection.from !== selectedId && connection.to !== selectedId,
    );
    window.__canvasApp.replaceState(replacement);
    return {
      selection: window.__canvasApp.getSelection(),
      undoDisabled: document.querySelector('[data-action="undo"]').disabled,
    };
  });

  expect(result.selection).toBeNull();
  expect(result.undoDisabled).toBe(true);
});

test('deletes a card after confirmation', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  page.on('dialog', (dialog) => dialog.accept());

  await page
    .locator(
      '[data-card-id="card-welcome"] [data-delete-card], [data-card-id="card-welcome"] [data-card-action="delete"]',
    )
    .click();

  await expect(page.locator('[data-card-id="card-welcome"]')).toHaveCount(0);
  const workspace = await page.evaluate(() => window.__canvasApp.getState());
  expect(workspace.cards.some((card) => card.id === 'card-welcome')).toBe(false);
  expect(
    workspace.connections.some((connection) => connection.id === 'connection-welcome'),
  ).toBe(false);
});

test('edits card text without dragging', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const before = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  const title = page.locator('[data-card-id="card-welcome"] [data-field="title"]');
  await title.dblclick();
  await title.fill('修改后的标题');
  await page.locator('[data-action="add-card"]').click();

  const after = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  expect(after.content.title).toBe('修改后的标题');
  expect(after.x).toBe(before.x);
  expect(after.y).toBe(before.y);
});

test('persists and undoes link URL edits', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await page.locator('[data-action="add-card"]').click();
  await page.locator('[data-template-type="link"]').click();

  const card = page.locator('.canvas-card.is-selected');
  const cardId = await card.getAttribute('data-card-id');
  const persistedCard = page.locator(`[data-card-id="${cardId}"]`);
  const url = persistedCard.locator('[data-field="url"]');
  const originalUrl = await url.inputValue();

  await url.fill('https://example.org/first');
  await url.press('Tab');
  expect(
    await page.evaluate((id) =>
      window.__canvasApp.getState().cards.find((item) => item.id === id).content.url,
    cardId),
  ).toBe('https://example.org/first');

  await page.locator('[data-action="undo"]').click();
  await expect(url).toHaveValue(originalUrl);

  await url.fill('https://example.org/saved');
  await url.press('Tab');
  await page.locator('[data-action="save"]').click();
  await page.reload();

  await expect(
    page.locator(`[data-card-id="${cardId}"] [data-field="url"]`),
  ).toHaveValue('https://example.org/saved');
});

test('resizes a card', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const before = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  const handle = page.locator('[data-card-id="card-welcome"] [data-resize-handle]');
  const box = await handle.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 50);
  await page.mouse.up();

  const after = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  expect(after.width).toBeGreaterThan(before.width);
  expect(after.height).toBeGreaterThan(before.height);
});

test('hides and reveals a card from the layer panel', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const visibilityButton = () =>
    page.locator(
      '[data-layer-id="card-welcome"] [data-layer-action="visibility"]',
    );
  await visibilityButton().click();
  await expect(page.locator('[data-card-id="card-welcome"]')).toBeHidden();
  expect(
    await page.evaluate(() =>
      window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome').hidden,
    ),
  ).toBe(true);

  await visibilityButton().click();
  await expect(page.locator('.canvas-card[data-card-id="card-welcome"]')).toBeVisible();
  expect(
    await page.evaluate(() =>
      window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome').hidden,
    ),
  ).toBe(false);
});

test('uploads a local image', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  const card = await createImageCard(page);

  await card.locator('[data-image-zone]').click();
  await page.locator('[data-image-input]').setInputFiles('tests/fixtures/sample-image.svg');

  await expect(card.locator('[data-image-zone] img')).toBeVisible();
  const imageDataUrl = await page.evaluate(() => {
    const selectedId = window.__canvasApp.getSelection().id;
    return window.__canvasApp
      .getState()
      .cards.find((card) => card.id === selectedId).content.imageDataUrl;
  });
  expect(imageDataUrl).toMatch(/^data:image\//);
});

test('accepts a dropped image', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  const card = await createImageCard(page);

  await card.locator('[data-image-zone]').evaluate((zone) => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="18"><rect width="32" height="18" fill="#1f4ed8"/></svg>';
    const file = new File([svg], 'dropped.svg', { type: 'image/svg+xml' });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    zone.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
  });

  await expect(card.locator('[data-image-zone] img')).toBeVisible();
});

test('reports an unsupported dropped file without changing image state', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  const card = await createImageCard(page);

  await card.locator('[data-image-zone]').evaluate((zone) => {
    const file = new File(['not an image'], 'notes.txt', { type: 'text/plain' });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    zone.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
  });

  await expect(page.locator('.canvas-toast')).toHaveText('Unsupported image type');
  await expect(page.locator('.canvas-toast')).toBeVisible();
  const imageDataUrl = await page.evaluate(() => {
    const selectedId = window.__canvasApp.getSelection().id;
    return window.__canvasApp
      .getState()
      .cards.find((card) => card.id === selectedId).content.imageDataUrl;
  });
  expect(imageDataUrl).toBe('');
});

test('preserves edited text when dragging immediately after editing', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  const title = page.locator('[data-card-id="card-welcome"] [data-field="title"]');
  await title.dblclick();
  await title.fill('拖动后保留的标题');

  const before = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  const toolbar = page.locator('[data-card-id="card-welcome"] .card-toolbar');
  const box = await toolbar.boundingBox();
  await page.mouse.move(box.x + 40, box.y + 15);
  await page.mouse.down();
  await page.mouse.move(box.x + 100, box.y + 45);
  await page.mouse.up();

  const after = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  expect(after.content.title).toBe('拖动后保留的标题');
  expect(after.x).toBeGreaterThan(before.x);
});

test('preserves edited text when resizing immediately after editing', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  const title = page.locator('[data-card-id="card-welcome"] [data-field="title"]');
  await title.dblclick();
  await title.fill('缩放后保留的标题');

  const before = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  const handle = page.locator('[data-card-id="card-welcome"] [data-resize-handle]');
  const box = await handle.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 70, box.y + box.height / 2 + 40);
  await page.mouse.up();

  const after = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  expect(after.content.title).toBe('缩放后保留的标题');
  expect(after.width).toBeGreaterThan(before.width);
  expect(after.height).toBeGreaterThan(before.height);
});

test('applies the first layer action after editing', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  const title = page.locator('[data-card-id="card-welcome"] [data-field="title"]');
  await title.dblclick();
  await title.fill('隐藏后保留的标题');

  await page
    .locator('[data-layer-id="card-welcome"] [data-layer-action="visibility"]')
    .click();

  const card = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'),
  );
  expect(card.hidden).toBe(true);
  expect(card.content.title).toBe('隐藏后保留的标题');
  await expect(page.locator('[data-card-id="card-welcome"]')).toBeHidden();
});

test('keeps the newest image when image processing finishes out of order', async ({ page }) => {
  await page.addInitScript(() => {
    const createBitmap = window.createImageBitmap.bind(window);
    window.createImageBitmap = async (source, ...options) => {
      const bitmap = await createBitmap(source, ...options);
      if (source?.name === 'slow-red.png') {
        await new Promise((resolve) => setTimeout(resolve, 250));
        window.__slowImageResolved = true;
      }
      return bitmap;
    };
  });
  await page.goto('/infinite-canvas.html');
  const card = await createImageCard(page);

  await card.locator('[data-image-zone]').evaluate(async (zone) => {
    const makeFile = (name, color) =>
      new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        canvas.width = 8;
        canvas.height = 8;
        const context = canvas.getContext('2d');
        context.fillStyle = color;
        context.fillRect(0, 0, 8, 8);
        canvas.toBlob(
          (blob) => resolve(new File([blob], name, { type: 'image/png' })),
          'image/png',
        );
      });
    const drop = (file) => {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      zone.dispatchEvent(
        new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }),
      );
    };

    const slowRed = await makeFile('slow-red.png', '#ff0000');
    const fastBlue = await makeFile('fast-blue.png', '#0000ff');
    drop(slowRed);
    drop(fastBlue);
  });

  await page.waitForFunction(() => window.__slowImageResolved === true);
  await page.waitForTimeout(100);
  const result = await page.evaluate(async () => {
    const selectedId = window.__canvasApp.getSelection().id;
    const dataUrl = window.__canvasApp
      .getState()
      .cards.find((item) => item.id === selectedId).content.imageDataUrl;
    const image = new Image();
    image.src = dataUrl;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0, 1, 1);
    return {
      dataUrl,
      domSource: document.querySelector('.canvas-card.is-selected [data-image-zone] img')?.src,
      pixel: [...context.getImageData(0, 0, 1, 1).data],
    };
  });
  expect(result.domSource).toBe(result.dataUrl);
  expect(result.pixel[2]).toBeGreaterThan(result.pixel[0]);
});

test('finishes a slow image without replacing a card being edited', async ({ page }) => {
  await page.addInitScript(() => {
    const createBitmap = window.createImageBitmap.bind(window);
    window.createImageBitmap = async (source, ...options) => {
      const bitmap = await createBitmap(source, ...options);
      if (source?.name === 'slow-edit.png') {
        window.__slowEditImageStarted = true;
        await new Promise((resolve) => setTimeout(resolve, 300));
        window.__slowEditImageResolved = true;
      }
      return bitmap;
    };
  });
  await page.goto('/infinite-canvas.html');
  const card = await createImageCard(page);

  await card.locator('[data-image-zone]').evaluate(async (zone) => {
    window.__editingImageCardNode = zone.closest('[data-card-id]');
    const canvas = document.createElement('canvas');
    canvas.width = 8;
    canvas.height = 8;
    const context = canvas.getContext('2d');
    context.fillStyle = '#00aa66';
    context.fillRect(0, 0, 8, 8);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const file = new File([blob], 'slow-edit.png', { type: 'image/png' });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    zone.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
  });
  await page.waitForFunction(() => window.__slowEditImageStarted === true);

  const title = card.locator('[data-field="title"]');
  await title.dblclick();
  await title.fill('处理中编辑');
  await page.waitForFunction(() => window.__slowEditImageResolved === true);
  await expect(card.locator('[data-image-zone] img')).toBeVisible();

  const result = await page.evaluate(() => {
    const selectedId = window.__canvasApp.getSelection().id;
    const currentNode = document.querySelector(
      `.canvas-card[data-card-id="${selectedId}"]`,
    );
    const current = window.__canvasApp
      .getState()
      .cards.find((item) => item.id === selectedId);
    return {
      stateTitle: current.content.title,
      domTitle: currentNode.querySelector('[data-field="title"]').textContent,
      nodePreserved: currentNode === window.__editingImageCardNode,
    };
  });
  expect(result.stateTitle).toBe('处理中编辑');
  expect(result.domTitle).toBe('处理中编辑');
  expect(result.nodePreserved).toBe(true);
});

test('records field-scoped patches for edit image and drag commands', async ({ page }) => {
  await page.addInitScript(() => {
    const clone = window.structuredClone.bind(window);
    window.__cardCommandPatches = [];
    window.structuredClone = (value, options) => {
      if (value?.entity === 'card' && value.beforePatch) {
        window.__cardCommandPatches.push({
          id: value.id,
          patch: clone(value.beforePatch),
        });
      }
      return clone(value, options);
    };
  });
  await page.goto('/infinite-canvas.html');
  const card = await createImageCard(page);
  const cardId = await page.evaluate(() => window.__canvasApp.getSelection().id);

  const title = card.locator('[data-field="title"]');
  await title.dblclick();
  await title.fill('正交命令');
  await title.press('Escape');

  await card.locator('[data-image-zone]').evaluate((zone) => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#2255ff"/></svg>';
    const file = new File([svg], 'patch-image.svg', { type: 'image/svg+xml' });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    zone.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
  });
  await expect(card.locator('[data-image-zone] img')).toBeVisible();

  const toolbar = card.locator('.card-toolbar');
  const box = await toolbar.boundingBox();
  await page.mouse.move(box.x + 40, box.y + 15);
  await page.mouse.down();
  await page.mouse.move(box.x + 90, box.y + 45);
  await page.mouse.up();

  const patches = await page.evaluate((id) =>
    window.__cardCommandPatches
      .filter((command) => command.id === id)
      .map((command) => command.patch),
    cardId,
  );
  expect(patches).toEqual(
    expect.arrayContaining([
      { content: { title: '图片记录' } },
      { content: { imageDataUrl: '' } },
      { x: expect.any(Number), y: expect.any(Number), zIndex: expect.any(Number) },
    ]),
  );
});
