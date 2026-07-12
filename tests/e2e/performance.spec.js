import { expect, test } from '@playwright/test';

test.use({ trace: 'off' });

test(
  '@performance keeps 30 cards and 40 connections responsive without rebuilding the cards layer',
  async ({ page }) => {
  test.setTimeout(45_000);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/infinite-canvas.html');

  await page.evaluate(() => {
    const cards = Array.from({ length: 30 }, (_, index) => ({
      id: `card-${String(index).padStart(2, '0')}`,
      type: 'basic',
      layerName: `Card ${String(index + 1).padStart(2, '0')}`,
      x: 80 + (index % 6) * 240,
      y: 80 + Math.floor(index / 6) * 180,
      width: 180,
      height: 120,
      zIndex: index + 1,
      hidden: false,
      content: {
        kicker: `Note ${String(index + 1).padStart(2, '0')}`,
        title: `Canvas card ${index + 1}`,
        copy: 'Generic performance fixture content.',
      },
      appearance: {},
    }));
    const ring = cards.map((card, index) => ({
      id: `connection-${String(index).padStart(2, '0')}`,
      from: card.id,
      to: cards[(index + 1) % cards.length].id,
      color: 'blue',
    }));
    const chords = Array.from({ length: 10 }, (_, index) => ({
      id: `connection-${index + 30}`,
      from: cards[index].id,
      to: cards[index + 2].id,
      color: index % 2 === 0 ? 'red' : 'yellow',
    }));

    window.__canvasApp.replaceState({
      schemaVersion: 1,
      updatedAt: new Date(0).toISOString(),
      viewport: { panX: 24, panY: 24, zoom: 0.7 },
      cards,
      connections: [...ring, ...chords],
    });
  });

  await expect(page.locator('.canvas-card')).toHaveCount(30);
  await expect(page.locator('.connection[data-connection-id]')).toHaveCount(40);
  await page.evaluate(() => document.fonts.ready);

  const initialPath = await page
    .locator('[data-connection-id="connection-00"]')
    .getAttribute('d');
  const observerSupport = await page.evaluate(() => {
    window.__performanceMetrics = {
      cardsLayerChildListMutations: 0,
      longTasks: [],
      interactionWindows: [],
      startedAt: performance.now(),
    };
    window.__cardsLayerObserver = new MutationObserver((records) => {
      window.__performanceMetrics.cardsLayerChildListMutations += records.filter(
        (record) => record.type === 'childList',
      ).length;
    });
    window.__cardsLayerObserver.observe(document.querySelector('.cards-layer'), {
      childList: true,
    });

    const supportsLongTask = PerformanceObserver.supportedEntryTypes.includes('longtask');
    if (supportsLongTask) {
      window.__longTaskObserver = new PerformanceObserver((list) => {
        window.__performanceMetrics.longTasks.push(
          ...list
            .getEntries()
            .filter((entry) => entry.startTime >= window.__performanceMetrics.startedAt)
            .map((entry) => ({ startTime: entry.startTime, duration: entry.duration })),
        );
      });
      window.__longTaskObserver.observe({ type: 'longtask' });
    }
    return { supportsLongTask };
  });

  const beginInteractionWindow = (label) =>
    page.evaluate((interactionLabel) => {
      window.__performanceMetrics.activeInteractionStartedAt = performance.now();
      window.__performanceMetrics.activeInteractionLabel = interactionLabel;
    }, label);
  const endInteractionWindow = () =>
    page.evaluate(() => {
      window.__performanceMetrics.interactionWindows.push({
        label: window.__performanceMetrics.activeInteractionLabel,
        startTime: window.__performanceMetrics.activeInteractionStartedAt,
        endTime: performance.now(),
      });
      delete window.__performanceMetrics.activeInteractionStartedAt;
      delete window.__performanceMetrics.activeInteractionLabel;
    });

  const sampleConnectionAttachment = () =>
    page.evaluate(() => {
      const cardCenter = (card) => ({
        x: card.x + card.width / 2,
        y: card.y + card.height / 2,
      });
      const cardEdgePoint = (card, targetPoint) => {
        const center = cardCenter(card);
        const dx = targetPoint.x - center.x;
        const dy = targetPoint.y - center.y;
        const halfWidth = card.width / 2;
        const halfHeight = card.height / 2;

        if (dx === 0 && dy === 0) return center;
        if (Math.abs(dx) * halfHeight > Math.abs(dy) * halfWidth) {
          return {
            x: center.x + Math.sign(dx) * halfWidth,
            y: center.y + (dy * halfWidth) / Math.abs(dx),
          };
        }
        return {
          x: center.x + (dx * halfHeight) / Math.abs(dy),
          y: center.y + Math.sign(dy) * halfHeight,
        };
      };

      const state = window.__canvasApp.getState();
      const connection = state.connections.find((item) => item.id === 'connection-00');
      const source = state.cards.find((card) => card.id === connection.from);
      const targetCard = state.cards.find((card) => card.id === connection.to);
      const draggedCard = state.cards.find((card) => card.id === 'card-00');
      const draggedElement = document.querySelector(
        '.canvas-card[data-card-id="card-00"]',
      );
      const visualPath = document.querySelector(
        '[data-connection-id="connection-00"]',
      );
      const hitPath = document.querySelector(
        '[data-connection-hit-id="connection-00"]',
      );
      const totalLength = visualPath.getTotalLength();
      const actualStart = visualPath.getPointAtLength(0);
      const actualEnd = visualPath.getPointAtLength(totalLength);

      return {
        visualD: visualPath.getAttribute('d'),
        hitD: hitPath.getAttribute('d'),
        expectedStart: cardEdgePoint(source, cardCenter(targetCard)),
        expectedEnd: cardEdgePoint(targetCard, cardCenter(source)),
        actualStart: { x: actualStart.x, y: actualStart.y },
        actualEnd: { x: actualEnd.x, y: actualEnd.y },
        cardState: { x: draggedCard.x, y: draggedCard.y },
        cardDom: {
          x: Number.parseFloat(draggedElement.style.left),
          y: Number.parseFloat(draggedElement.style.top),
        },
      };
    });
  const attachmentSamples = [];
  const target = page.locator('.canvas-card[data-card-id="card-00"]');
  for (let index = 0; index < 10; index += 1) {
    const box = await target.boundingBox();
    const direction = index % 2 === 0 ? 1 : -1;
    await beginInteractionWindow(`drag-${index}`);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    const moveOffsets = index === 0 ? [8, 16, 24] : [24];
    for (const offset of moveOffsets) {
      await page.mouse.move(
        box.x + box.width / 2 + direction * offset,
        box.y + box.height / 2 + direction * (offset / 2),
        { steps: 2 },
      );
      if (index === 0) {
        // A single state/DOM/SVG read keeps sampling below long-task scale.
        attachmentSamples.push(await sampleConnectionAttachment());
      }
    }
    await endInteractionWindow();
    await page.mouse.up();
    await page.waitForTimeout(400);
  }

  expect(attachmentSamples).toHaveLength(3);
  for (const sample of attachmentSamples) {
    expect(sample.visualD).not.toBe(initialPath);
    expect(sample.visualD).toBe(sample.hitD);
    expect(
      Math.hypot(
        sample.cardDom.x - sample.cardState.x,
        sample.cardDom.y - sample.cardState.y,
      ),
    ).toBeLessThanOrEqual(0.001);
    expect(
      Math.hypot(
        sample.actualStart.x - sample.expectedStart.x,
        sample.actualStart.y - sample.expectedStart.y,
      ),
    ).toBeLessThanOrEqual(1);
    expect(
      Math.hypot(
        sample.actualEnd.x - sample.expectedEnd.x,
        sample.actualEnd.y - sample.expectedEnd.y,
      ),
    ).toBeLessThanOrEqual(1);
  }

  const viewport = page.getByTestId('canvas-viewport');
  const viewportBox = await viewport.boundingBox();
  const wheelPoint = {
    x: viewportBox.x + viewportBox.width * 0.75,
    y: viewportBox.y + viewportBox.height * 0.45,
  };
  await page.mouse.move(wheelPoint.x, wheelPoint.y);
  await beginInteractionWindow('zoom-in');
  await page.mouse.wheel(0, -180);
  await endInteractionWindow();
  await page.waitForTimeout(400);
  await beginInteractionWindow('zoom-out');
  await page.mouse.wheel(0, 180);
  await endInteractionWindow();
  await page.waitForTimeout(400);

  const findBlankCanvasPoint = () =>
    page.evaluate(() => {
      const viewport = document.querySelector('[data-testid="canvas-viewport"]');
      const rect = viewport.getBoundingClientRect();
      const interactiveSelector = [
        '.canvas-card',
        '.connection-hit',
        '.connection',
        '.zoom-dock',
        '.template-picker',
        '.canvas-toast',
        'button',
        'input',
        '[contenteditable]',
      ].join(',');

      const inset = 18;
      const candidates = [
        [rect.left + inset, rect.top + inset],
        [rect.left + rect.width / 2, rect.top + inset],
        [rect.right - inset, rect.top + inset],
        [rect.left + inset, rect.top + rect.height / 2],
        [rect.right - inset, rect.top + rect.height / 2],
        [rect.left + inset, rect.bottom - inset],
        [rect.left + rect.width / 2, rect.bottom - inset],
        [rect.right - inset, rect.bottom - inset],
      ];
      for (const [x, y] of candidates) {
        const target = document.elementFromPoint(x, y);
        if (target && viewport.contains(target) && !target.closest(interactiveSelector)) {
          return { x, y };
        }
      }
      throw new Error('No blank canvas point available for pan gesture');
    });

  for (let index = 0; index < 4; index += 1) {
    const direction = index % 2 === 0 ? 1 : -1;
    const start = await findBlankCanvasPoint();
    const panAttemptBefore = await page.evaluate(() => window.__canvasApp.getState().viewport);
    await beginInteractionWindow(`pan-${index}`);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + direction * 30, start.y + direction * 18, {
      steps: 4,
    });
    await endInteractionWindow();
    await page.mouse.up();
    await page.waitForTimeout(400);
    const panAttemptAfter = await page.evaluate(() => window.__canvasApp.getState().viewport);
    expect(panAttemptAfter.panX - panAttemptBefore.panX).toBeCloseTo(direction * 30, 5);
    expect(panAttemptAfter.panY - panAttemptBefore.panY).toBeCloseTo(direction * 18, 5);
    expect(panAttemptAfter.zoom).toBe(panAttemptBefore.zoom);
  }
  await page.waitForTimeout(500);

  const metrics = await page.evaluate(() => {
    window.__cardsLayerObserver.disconnect();
    window.__longTaskObserver?.disconnect();
    const state = window.__canvasApp.getState();
    const card = state.cards.find((item) => item.id === 'card-00');
    const cardElement = document.querySelector('.canvas-card[data-card-id="card-00"]');
    const visualPath = document.querySelector('[data-connection-id="connection-00"]');
    const hitPath = document.querySelector('[data-connection-hit-id="connection-00"]');
    const interactionLongTasks = window.__performanceMetrics.longTasks.filter((entry) =>
      window.__performanceMetrics.interactionWindows.some(
        (interaction) =>
          entry.startTime < interaction.endTime &&
          entry.startTime + entry.duration > interaction.startTime,
      ),
    );
    return {
      ...window.__performanceMetrics,
      elapsed: performance.now() - window.__performanceMetrics.startedAt,
      maxInteractionLongTask: Math.max(
        0,
        ...interactionLongTasks.map((entry) => entry.duration),
      ),
      cardCount: state.cards.length,
      connectionCount: state.connections.length,
      cardState: { x: card.x, y: card.y },
      cardDom: {
        x: Number.parseFloat(cardElement.style.left),
        y: Number.parseFloat(cardElement.style.top),
      },
      visualPath: visualPath.getAttribute('d'),
      hitPath: hitPath.getAttribute('d'),
    };
  });

  console.log(
    `performance: elapsed=${metrics.elapsed.toFixed(1)}ms, ` +
      `cards-layer childList=${metrics.cardsLayerChildListMutations}, ` +
      `interaction-longtask=${observerSupport.supportsLongTask ? `${metrics.maxInteractionLongTask.toFixed(1)}ms` : 'unsupported'}`,
  );

  expect(metrics.visualPath).toBe(metrics.hitPath);
  expect(metrics.cardsLayerChildListMutations).toBe(0);
  if (observerSupport.supportsLongTask) {
    expect(metrics.maxInteractionLongTask).toBeLessThanOrEqual(100);
  }
  expect(metrics.cardCount).toBe(30);
  expect(metrics.connectionCount).toBe(40);
  expect(metrics.cardDom).toEqual(metrics.cardState);
  },
);
