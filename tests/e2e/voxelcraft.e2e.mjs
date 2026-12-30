import { test, expect } from '@playwright/test';

test('ULG-Craft native WebGPU voxel sandbox renders PBR world, collapses overhangs & reacts Na+H2O', async ({ page }) => {
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  await page.goto('/voxelcraft.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ULG_CRAFT__ && window.__ULG_CRAFT__.ready), {
    timeout: 60_000
  });
  await page.waitForTimeout(2000);

  const initial = await page.evaluate(() => ({
    webgpuReady: window.__ULG_CRAFT__.webgpuReady,
    uncapturedErrors: window.__ULG_CRAFT__.uncapturedErrors,
    frames: window.__ULG_CRAFT__.frames
  }));
  expect(initial.webgpuReady).toBe(true);
  expect(initial.uncapturedErrors).toEqual([]);
  await page.screenshot({ path: 'test-results/voxelcraft-01-world.png' });

  // Trigger real cantilever structural collapse
  await page.evaluate(() => window.__ULG_CRAFT__.triggerCollapseDemo());
  await page.waitForTimeout(1800);
  await page.screenshot({ path: 'test-results/voxelcraft-02-physics-collapse.png' });

  // Trigger real Gate 2 Na + H2O explosive reaction + thermal ignition
  await page.evaluate(() => window.__ULG_CRAFT__.triggerSodiumWaterDemo());
  await page.waitForTimeout(2500);

  const after = await page.evaluate(() => ({
    uncapturedErrors: window.__ULG_CRAFT__.uncapturedErrors,
    stats: window.__ULG_CRAFT__.stats
  }));
  console.log('ULG-Craft after:', JSON.stringify(after, null, 2));

  expect(after.uncapturedErrors).toEqual([]);
  expect(after.stats.minedBlocks).toBeGreaterThan(0);
  expect(after.stats.reactionEvents).toBeGreaterThan(0);
  expect(after.stats.telemetry.totalSpawned).toBeGreaterThan(0);
  expect(Math.max(after.stats.telemetry.fvm.peakTempK || 0, after.stats.telemetry.fvm.maxTempK || 0)).toBeGreaterThan(350);
  await page.screenshot({ path: 'test-results/voxelcraft-03-thermal-reaction.png' });

  expect(pageErrors, `pageErrors: ${pageErrors.join('\n')}`).toEqual([]);
  const fatal = consoleErrors.filter((e) => !e.includes('favicon'));
  expect(fatal, `consoleErrors: ${fatal.join('\n')}`).toEqual([]);
});
