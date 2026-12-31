import { test, expect } from '@playwright/test';

test('ULG-Rash loads Pacific Coast Highway with live WebGPU sparks, nitro FVM plume, combat & Thermal IR visor', async ({ page }) => {
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  await page.goto('/roadrash.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ULG_ROADRASH__ && window.__ULG_ROADRASH__.ready), {
    timeout: 60_000
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test-results/roadrash-01-highway.png' });

  // Accelerate with C8H18 Nitro + trigger attack & crash spark shower
  await page.evaluate(() => window.__ULG_ROADRASH__.triggerNitro(1.5));
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.__ULG_ROADRASH__.triggerAttack());
  await page.waitForTimeout(250);
  await page.screenshot({ path: 'test-results/roadrash-02-combat-nitro.png' });

  await page.evaluate(() => window.__ULG_ROADRASH__.triggerCrashDemo());
  await page.waitForTimeout(600);

  const after = await page.evaluate(() => ({
    webgpuReady: window.__ULG_ROADRASH__.webgpuReady,
    uncapturedErrors: window.__ULG_ROADRASH__.uncapturedErrors,
    speedMph: window.__ULG_ROADRASH__.speedMph,
    distanceM: window.__ULG_ROADRASH__.distanceM,
    wipeouts: window.__ULG_ROADRASH__.wipeouts,
    physicsTelemetry: window.__ULG_ROADRASH__.physicsTelemetry
  }));
  console.log('ULG-Rash after:', JSON.stringify(after, null, 2));

  expect(after.webgpuReady).toBe(true);
  expect(after.uncapturedErrors).toEqual([]);
  expect(after.distanceM).toBeGreaterThan(45);
  expect(after.wipeouts).toBeGreaterThanOrEqual(1);
  expect(after.physicsTelemetry.totalSpawned).toBeGreaterThan(0);
  expect(after.physicsTelemetry.lawGraph.operatorCount).toBeGreaterThanOrEqual(4);
  await page.screenshot({ path: 'test-results/roadrash-03-crash-sparks.png' });

  await page.evaluate(() => window.__ULG_ROADRASH__.setVisor('ir'));
  await page.waitForTimeout(350);
  const irFilter = await page.evaluate(() => {
    const c = document.querySelector('#rash-root canvas:not(#ulg-rash-overlay)');
    return c ? c.style.filter : '';
  });
  expect(irFilter === '' || irFilter === 'none').toBe(true);
  const irTitle = await page.locator('#em-scale-title').textContent();
  expect(irTitle).toContain('LWIR');
  await page.screenshot({ path: 'test-results/roadrash-04-thermal-visor.png' });

  await page.evaluate(() => window.__ULG_ROADRASH__.setVisor('uv'));
  await page.waitForTimeout(100);
  const uvMeta = await page.evaluate(() => ({
    title: document.querySelector('#em-scale-title')?.textContent || '',
    hasUvClass: Boolean(document.querySelector('.em-scale-bar')?.classList.contains('preset-uv'))
  }));
  expect(uvMeta.title).toContain('UV');
  expect(uvMeta.hasUvClass).toBe(true);

  await page.evaluate(() => {
    window.__ULG_ROADRASH__.setVisor('vis');
    window.__ULG_ROADRASH__.webxr.setStereoPreview(true);
  });
  await page.waitForTimeout(450);
  const xrState = await page.evaluate(() => {
    const dash = document.querySelector('#rash-dash')?.getBoundingClientRect();
    const pos = document.querySelector('#dash-pos')?.getBoundingClientRect();
    const touchEl = document.querySelector('.ulg-touch-toggle');
    return {
      mode: window.__ULG_ROADRASH__.webxr.getMode(),
      cam: window.__ULG_ROADRASH__.cameraMode,
      dashRight: dash ? dash.right : 9999,
      halfW: window.innerWidth * 0.5,
      posHeight: pos ? pos.height : 999,
      touchHidden: touchEl ? getComputedStyle(touchEl).display === 'none' : true
    };
  });
  expect(xrState.mode).toBe('stereo-preview');
  expect(xrState.cam).toBe('cockpit');
  expect(xrState.dashRight).toBeLessThanOrEqual(xrState.halfW + 4);
  expect(xrState.posHeight).toBeLessThan(28);
  expect(xrState.touchHidden).toBe(true);
  await page.screenshot({ path: 'test-results/roadrash-05-sbs-stereo.png' });
  await page.evaluate(() => window.__ULG_ROADRASH__.webxr.setStereoPreview(false));
  await page.waitForTimeout(200);

  // Verify garage modal pauses simulation progression (allow one throttled HUD tick to settle)
  await page.click('#btn-garage');
  await page.waitForTimeout(180);
  const distPausedStart = await page.evaluate(() => window.__ULG_ROADRASH__.distanceM);
  await page.waitForTimeout(350);
  const distPausedEnd = await page.evaluate(() => window.__ULG_ROADRASH__.distanceM);
  expect(Math.abs(distPausedEnd - distPausedStart)).toBeLessThan(0.01);
  await page.click('#btn-garage-close');

  const mutedOn = await page.evaluate(() => window.__ULG_ROADRASH__.toggleAudio());
  const mutedOff = await page.evaluate(() => window.__ULG_ROADRASH__.toggleAudio());
  expect(mutedOn).toBe(true);
  expect(mutedOff).toBe(false);

  expect(pageErrors, `pageErrors: ${pageErrors.join('\n')}`).toEqual([]);
  const fatalConsole = consoleErrors.filter((e) => !e.includes('favicon') && !e.includes('AudioContext'));
  expect(fatalConsole, `consoleErrors: ${fatalConsole.join('\n')}`).toEqual([]);
});
