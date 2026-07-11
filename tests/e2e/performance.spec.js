import { expect, test } from '@playwright/test';

test('keeps 30 cards and 40 connections responsive without rebuilding the cards layer', async ({
  page,
}) => {
  test.setTimeout(45_000);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');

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

  const initialPath = await page
    .locator('[data-connection-id="connection-00"]')
    .getAttribute('d');
  const observerSupport = await page.evaluate(() => {
    window.__performanceMetrics = {
      cardsLayerChildListMutations: 0,
      longTasks: [],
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
          ...list.getEntries().map((entry) => entry.duration),
        );
      });
      window.__longTaskObserver.observe({ type: 'longtask', buffered: true });
    }
    return { supportsLongTask };
  });

  let changedPath;
  const target = page.locator('.canvas-card[data-card-id="card-00"]');
  for (let index = 0; index < 10; index += 1) {
    const box = await target.boundingBox();
    const direction = index % 2 === 0 ? 1 : -1;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      box.x + box.width / 2 + direction * 24,
      box.y + box.height / 2 + direction * 12,
      { steps: 4 },
    );
    await page.waitForTimeout(350);
    await page.mouse.up();
    await page.waitForTimeout(150);
    if (index === 0) {
      changedPath = await page
        .locator('[data-connection-id="connection-00"]')
        .getAttribute('d');
    }
  }

  const viewport = page.getByTestId('canvas-viewport');
  const viewportBox = await viewport.boundingBox();
  const wheelPoint = {
    x: viewportBox.x + viewportBox.width * 0.75,
    y: viewportBox.y + viewportBox.height * 0.45,
  };
  await page.mouse.move(wheelPoint.x, wheelPoint.y);
  await page.mouse.wheel(0, -180);
  await page.waitForTimeout(500);
  await page.mouse.wheel(0, 180);
  await page.waitForTimeout(500);

  for (let index = 0; index < 4; index += 1) {
    const direction = index % 2 === 0 ? 1 : -1;
    const start = {
      x: viewportBox.x + viewportBox.width - 280,
      y: viewportBox.y + viewportBox.height - 90,
    };
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + direction * 30, start.y + direction * 18, {
      steps: 4,
    });
    await page.waitForTimeout(500);
    await page.mouse.up();
    await page.waitForTimeout(250);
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
    return {
      ...window.__performanceMetrics,
      elapsed: performance.now() - window.__performanceMetrics.startedAt,
      maxLongTask: Math.max(0, ...window.__performanceMetrics.longTasks),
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
      `longtask=${observerSupport.supportsLongTask ? `${metrics.maxLongTask.toFixed(1)}ms` : 'unsupported'}`,
  );

  expect(changedPath).not.toBe(initialPath);
  expect(metrics.visualPath).toBe(metrics.hitPath);
  expect(metrics.cardsLayerChildListMutations).toBe(0);
  expect(metrics.elapsed).toBeLessThan(20_000);
  if (observerSupport.supportsLongTask) expect(metrics.maxLongTask).toBeLessThanOrEqual(100);
  expect(metrics.cardCount).toBe(30);
  expect(metrics.connectionCount).toBe(40);
  expect(metrics.cardDom).toEqual(metrics.cardState);
});
