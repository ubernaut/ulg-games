import { test, expect } from '@playwright/test';

test('ULG2 Demo Games Hub probes WebGPU + local PeerCompute GGUF endpoint and links all 4 games', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ULG_HUB__), { timeout: 30_000 });

  const state = await page.evaluate(() => window.__ULG_HUB__);
  const cardCount = await page.locator('.game-card').count();
  console.log('Hub probe:', JSON.stringify(state), 'cards:', cardCount);
  expect(state.webgpu).toBe(true);
  expect(state.localModelAvailable).toBe(true);
  expect(cardCount).toBe(4);
  expect(errors).toEqual([]);

  await page.screenshot({ path: 'test-results/hub-01-arcade.png' });
});
