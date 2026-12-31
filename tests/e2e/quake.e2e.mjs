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

  // Spawn destructible showcase props explicitly so spawn shot remains authentic uncluttered e1m1
  await page.evaluate(() => window.__ULG_QUAKE__.spawnProps());
  await page.waitForTimeout(120);

  // Trigger real Thunderbolt lightning arc + rocket blast detoning destructible corridor props
  await page.evaluate(() => window.__ULG_QUAKE__.triggerLightningArc());
  await page.waitForTimeout(200);
  const blast1 = await page.evaluate(() => window.__ULG_QUAKE__.triggerTestBlast());
  await page.waitForTimeout(450);
  await page.screenshot({ path: 'test-results/quake-02-blast-debris.png' });

  await page.evaluate(() => window.__ULG_QUAKE__.triggerTestBlast());
  await page.waitForTimeout(2600);

  const after = await page.evaluate(() => ({
    uncapturedErrors: window.__ULG_QUAKE__.uncapturedErrors,
    destructionStats: window.__ULG_QUAKE__.destructionStats,
    propsStats: window.__ULG_QUAKE__.propsStats,
    physicsTelemetry: window.__ULG_QUAKE__.physicsTelemetry,
    crosshairMaterial: window.__ULG_QUAKE__.crosshairMaterial
  }));

  console.log('ULG-Quake blast1:', blast1);
  console.log('ULG-Quake after:', JSON.stringify(after, null, 2));

  expect(after.uncapturedErrors).toEqual([]);
  expect(after.destructionStats.carvedCellCount).toBeGreaterThan(0);
  expect(after.destructionStats.lightningArcCount).toBeGreaterThanOrEqual(1);
  expect(after.propsStats.detonatedProps).toBeGreaterThanOrEqual(1);
  expect(after.physicsTelemetry.totalSpawned).toBeGreaterThan(0);
  expect(after.physicsTelemetry.totalBlastsInjected).toBeGreaterThanOrEqual(2);
  expect(after.physicsTelemetry.solidWallCoupled).toBe(true);
  expect(after.physicsTelemetry.lawGraph.operatorCount).toBeGreaterThanOrEqual(4);
  expect(Math.max(after.physicsTelemetry.fvm.peakTempK || 0, after.physicsTelemetry.fvm.maxTempK || 0)).toBeGreaterThan(350);
  expect(after.crosshairMaterial).not.toBeNull();
  expect(after.crosshairMaterial.rho0).toBeGreaterThan(0);
  await page.screenshot({ path: 'test-results/quake-03-crater-rubble.png' });

  // Verify EM-Spectrum Thermal IR visor + Tactical Flashlight + SBS Stereo VR + clean e1m1 -> start map transition
  await page.evaluate(() => {
    window.__ULG_QUAKE__.toggleFlashlight();
    window.__ULG_QUAKE__.setVisor('ir');
  });
  await page.waitForTimeout(350);
  await page.screenshot({ path: 'test-results/quake-04-thermal-visor.png' });
  const flOn = await page.evaluate(() => window.__ULG_QUAKE__.flashlightOn);
  expect(flOn).toBe(true);
  await page.evaluate(() => {
    window.__ULG_QUAKE__.toggleFlashlight();
    window.__ULG_QUAKE__.setVisor('vis');
    window.__ULG_QUAKE__.webxr.setStereoPreview(true);
  });
  await page.waitForTimeout(350);
  const xrState = await page.evaluate(() => ({
    mode: window.__ULG_QUAKE__.webxr.getMode(),
    stereo: window.__ULG_QUAKE__.webxr.isStereoActive(),
    uncapturedErrors: window.__ULG_QUAKE__.uncapturedErrors
  }));
  expect(xrState.mode).toBe('stereo-preview');
  expect(xrState.stereo).toBe(true);
  expect(xrState.uncapturedErrors).toEqual([]);
  await page.screenshot({ path: 'test-results/quake-04b-sbs-stereo.png' });
  await page.evaluate(() => window.__ULG_QUAKE__.webxr.setStereoPreview(false));

  // Verify clean multi-map switch (e1m1 -> start)
  await page.evaluate(() => window.__ULG_QUAKE__.switchMap('start'));
  await page.waitForFunction(() => Boolean(window.__ULG_QUAKE__.ready && window.__ULG_QUAKE__.mapName === 'start' && window.__ULG_QUAKE__.destructionStats.registeredSurfaces > 20), {
    timeout: 30_000
  });
  await page.waitForTimeout(450);
  const afterMap = await page.evaluate(() => ({
    mapName: window.__ULG_QUAKE__.mapName,
    uncapturedErrors: window.__ULG_QUAKE__.uncapturedErrors,
    registeredSurfaces: window.__ULG_QUAKE__.destructionStats.registeredSurfaces
  }));
  console.log('ULG-Quake switched map:', JSON.stringify(afterMap));
  expect(afterMap.mapName).toBe('start');
  expect(afterMap.uncapturedErrors).toEqual([]);

  expect(pageErrors, `pageErrors: ${pageErrors.join('\n')}`).toEqual([]);
  const fatalConsole = consoleErrors.filter((e) => !e.includes('favicon') && !e.includes('AudioContext'));
  expect(fatalConsole, `consoleErrors: ${fatalConsole.join('\n')}`).toEqual([]);
});

test('ULG-Quake Gothic Slipgate Fallback Arena (?fallback=1) renders procedural PBR, fires rockets/lightning & destroys props', async ({ page }) => {
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  await page.goto('/quake.html?fallback=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ULG_QUAKE__ && window.__ULG_QUAKE__.ready), {
    timeout: 60_000
  });
  await page.waitForTimeout(900);

  await page.evaluate(() => {
    window.__ULG_QUAKE__.triggerLightningArc();
    window.__ULG_QUAKE__.triggerTestBlast();
  });
  await page.waitForTimeout(750);

  const fb = await page.evaluate(() => ({
    fallbackMode: window.__ULG_QUAKE__.fallbackMode,
    uncapturedErrors: window.__ULG_QUAKE__.uncapturedErrors,
    destructionStats: window.__ULG_QUAKE__.destructionStats,
    propsStats: window.__ULG_QUAKE__.propsStats
  }));
  console.log('ULG-Quake Fallback Arena:', JSON.stringify(fb, null, 2));

  expect(fb.fallbackMode).toBe(true);
  expect(fb.uncapturedErrors).toEqual([]);
  expect(fb.destructionStats.lightningArcCount).toBeGreaterThanOrEqual(1);
  expect(fb.propsStats.detonatedProps).toBeGreaterThanOrEqual(1);
  await page.screenshot({ path: 'test-results/quake-05-fallback-arena.png' });

  await page.evaluate(() => window.__ULG_QUAKE__.webxr.setStereoPreview(true));
  await page.waitForTimeout(300);
  const fbXr = await page.evaluate(() => {
    const chr = document.getElementById('fb-crosshair-r')?.getBoundingClientRect();
    const bar = document.querySelector('.fb-status-bar')?.getBoundingClientRect();
    const touchEl = document.querySelector('.ulg-touch-toggle');
    return {
      mode: window.__ULG_QUAKE__.webxr.getMode(),
      stereoCls: document.body.classList.contains('quake-stereo'),
      crosshairRCenterX: chr ? chr.left + chr.width * 0.5 : -1,
      expectedRX: window.innerWidth * 0.75,
      statusBarRight: bar ? bar.right : 9999,
      halfW: window.innerWidth * 0.5,
      touchHidden: touchEl ? getComputedStyle(touchEl).display === 'none' : true
    };
  });
  expect(fbXr.mode).toBe('stereo-preview');
  expect(fbXr.stereoCls).toBe(true);
  expect(Math.abs(fbXr.crosshairRCenterX - fbXr.expectedRX)).toBeLessThan(10);
  expect(fbXr.statusBarRight).toBeLessThanOrEqual(fbXr.halfW + 4);
  expect(fbXr.touchHidden).toBe(true);
  await page.screenshot({ path: 'test-results/quake-05b-fallback-sbs.png' });
  await page.evaluate(() => {
    window.__ULG_QUAKE__.resetTerrain?.();
    window.__ULG_QUAKE__.webxr.setStereoPreview(false);
  });
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => document.body.classList.contains('quake-stereo'))).toBe(false);

  expect(pageErrors, `pageErrors: ${pageErrors.join('\n')}`).toEqual([]);
  const fatalConsole = consoleErrors.filter((e) => !e.includes('favicon') && !e.includes('AudioContext'));
  expect(fatalConsole, `consoleErrors: ${fatalConsole.join('\n')}`).toEqual([]);
});
