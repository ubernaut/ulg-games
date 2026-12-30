import { test, expect } from '@playwright/test';

test('ULG-Quake loads e1m1 with Gate 1-2 PBR materials, live WebGPU destruction, MPM debris & FVM blast', async ({ page }) => {
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  await page.goto('/quake.html?map=e1m1', { waitUntil: 'domcontentloaded' });

  await page.waitForFunction(() => Boolean(window.__ULG_QUAKE__ && window.__ULG_QUAKE__.ready), {
    timeout: 60_000
  });
  // Allow a couple seconds for initial frames, lighting, and telemetry readbacks
  await page.waitForTimeout(2500);

  const initial = await page.evaluate(() => ({
    ready: window.__ULG_QUAKE__.ready,
    webgpuReady: window.__ULG_QUAKE__.webgpuReady,
    uncapturedErrors: window.__ULG_QUAKE__.uncapturedErrors,
    destructionStats: window.__ULG_QUAKE__.destructionStats,
    crosshairMaterial: window.__ULG_QUAKE__.crosshairMaterial,
    frames: window.__ULG_QUAKE__.frames
  }));

  expect(initial.webgpuReady).toBe(true);
  expect(initial.destructionStats.registeredSurfaces).toBeGreaterThan(50);
  expect(initial.uncapturedErrors).toEqual([]);
  await page.screenshot({ path: 'test-results/quake-01-spawn.png' });

  // Trigger real rocket/explosion blasts directly in front of player
  const blast1 = await page.evaluate(() => window.__ULG_QUAKE__.triggerTestBlast());
  await page.waitForTimeout(450);
  await page.screenshot({ path: 'test-results/quake-02-blast-debris.png' });

  await page.evaluate(() => window.__ULG_QUAKE__.triggerTestBlast());
  await page.waitForTimeout(3000);

  const after = await page.evaluate(() => ({
    uncapturedErrors: window.__ULG_QUAKE__.uncapturedErrors,
    destructionStats: window.__ULG_QUAKE__.destructionStats,
    physicsTelemetry: window.__ULG_QUAKE__.physicsTelemetry,
    crosshairMaterial: window.__ULG_QUAKE__.crosshairMaterial
  }));

  console.log('ULG-Quake blast1:', blast1);
  console.log('ULG-Quake after:', JSON.stringify(after, null, 2));

  expect(after.uncapturedErrors).toEqual([]);
  expect(after.destructionStats.carvedCellCount).toBeGreaterThan(0);
  expect(after.physicsTelemetry.totalSpawned).toBeGreaterThan(0);
  expect(after.physicsTelemetry.totalBlastsInjected).toBeGreaterThanOrEqual(2);
  expect(Math.max(after.physicsTelemetry.fvm.peakTempK || 0, after.physicsTelemetry.fvm.maxTempK || 0)).toBeGreaterThan(350);
  expect(after.crosshairMaterial).not.toBeNull();
  expect(after.crosshairMaterial.rho0).toBeGreaterThan(0);
  await page.screenshot({ path: 'test-results/quake-03-crater-rubble.png' });

  expect(pageErrors, `pageErrors: ${pageErrors.join('\n')}`).toEqual([]);
  const fatalConsole = consoleErrors.filter((e) => !e.includes('favicon') && !e.includes('AudioContext'));
  expect(fatalConsole, `consoleErrors: ${fatalConsole.join('\n')}`).toEqual([]);
});
