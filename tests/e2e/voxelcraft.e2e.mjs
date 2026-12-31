import { test, expect } from '@playwright/test';

test('ULG-Craft M3 multi-biome PBR world, collapse, metallurgy, Na+H2O, thermite & Thermal IR visor', async ({ page }) => {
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
    frames: window.__ULG_CRAFT__.frames,
    biome: window.__ULG_CRAFT__.getBiome?.()
  }));
  expect(initial.webgpuReady).toBe(true);
  expect(initial.uncapturedErrors).toEqual([]);
  await page.screenshot({ path: 'test-results/voxelcraft-01-world.png' });

  // Trigger real cantilever structural collapse
  await page.evaluate(() => window.__ULG_CRAFT__.triggerCollapseDemo());
  await page.waitForTimeout(1800);
  await page.screenshot({ path: 'test-results/voxelcraft-02-physics-collapse.png' });

  // Trigger Gate 2 Na + H2O blast, furnace temp gate, smelting & 2 Al + Fe2O3 Thermite!
  const gateCheck = await page.evaluate(() => ({
    sicCold: window.__ULG_CRAFT__.smeltRecipe('smelt_sic')
  }));
  expect(gateCheck.sicCold.ok).toBe(false);
  expect(gateCheck.sicCold.reason).toBe('furnace_too_cold');

  await page.evaluate(() => {
    window.__ULG_CRAFT__.smeltRecipe('smelt_iron');
    window.__ULG_CRAFT__.craftPickaxe('Fe');
    window.__ULG_CRAFT__.triggerSodiumWaterDemo();
    window.__ULG_CRAFT__.triggerThermiteDemo();
  });
  await page.waitForTimeout(2600);

  const after = await page.evaluate(() => ({
    uncapturedErrors: window.__ULG_CRAFT__.uncapturedErrors,
    stats: window.__ULG_CRAFT__.stats
  }));
  console.log('ULG-Craft M3 after:', JSON.stringify(after, null, 2));

  expect(after.uncapturedErrors).toEqual([]);
  expect(after.stats.minedBlocks).toBeGreaterThan(0);
  expect(after.stats.reactionEvents).toBeGreaterThanOrEqual(2);
  expect(after.stats.thermiteReactions).toBeGreaterThanOrEqual(1);
  expect(after.stats.smeltedCount).toBeGreaterThanOrEqual(1);
  expect(after.stats.fluidFlowEvents).toBeGreaterThanOrEqual(1);
  expect(after.stats.telemetry.solidWallCoupled).toBe(true);
  expect(after.stats.telemetry.lawGraph?.operatorCount).toBeGreaterThanOrEqual(4);
  expect(after.stats.telemetry.totalSpawned).toBeGreaterThan(0);
  expect(Math.max(after.stats.telemetry.fvm.peakTempK || 0, after.stats.telemetry.fvm.maxTempK || 0)).toBeGreaterThan(400);
  await page.screenshot({ path: 'test-results/voxelcraft-03-thermal-reaction.png' });

  // Switch to Thermal IR EM-spectrum visor, then SBS Stereo WebXR preview
  await page.evaluate(() => window.__ULG_CRAFT__.setVisorPreset('ir'));
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'test-results/voxelcraft-04-thermal-visor.png' });

  await page.evaluate(() => {
    window.__ULG_CRAFT__.setVisorPreset('vis');
    window.__ULG_CRAFT__.webxr.setStereoPreview(true);
  });
  await page.waitForTimeout(450);
  const xrCraft = await page.evaluate(() => {
    const hb = document.getElementById('hotbar')?.getBoundingClientRect();
    const mb = document.getElementById('mine-bar');
    const div = document.getElementById('craft-sbs-divider')?.getBoundingClientRect();
    const touchEl = document.querySelector('.ulg-touch-toggle');
    return {
      mode: window.__ULG_CRAFT__.webxr.getMode(),
      stereo: window.__ULG_CRAFT__.webxr.isStereoActive(),
      stereoCls: document.body.classList.contains('craft-stereo'),
      hotbarRight: hb ? hb.right : 9999,
      halfW: window.innerWidth * 0.5,
      mineBarLeftPct: mb ? getComputedStyle(mb).left : '',
      dividerX: div ? div.left : -1,
      touchHidden: touchEl ? getComputedStyle(touchEl).display === 'none' : true,
      uncapturedErrors: window.__ULG_CRAFT__.uncapturedErrors
    };
  });
  expect(xrCraft.mode).toBe('stereo-preview');
  expect(xrCraft.stereo).toBe(true);
  expect(xrCraft.stereoCls).toBe(true);
  expect(xrCraft.hotbarRight).toBeLessThanOrEqual(xrCraft.halfW + 4);
  expect(xrCraft.touchHidden).toBe(true);
  expect(xrCraft.uncapturedErrors).toEqual([]);
  await page.screenshot({ path: 'test-results/voxelcraft-05-sbs-stereo.png' });
  await page.evaluate(() => window.__ULG_CRAFT__.webxr.setStereoPreview(false));

  // Verify clicking a HUD button does NOT lock out keyboard movement
  const posBeforeMove = await page.evaluate(() => window.__ULG_CRAFT__.getPlayerPos());
  await page.click('#btn-heatmap');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(350);
  await page.keyboard.up('KeyW');
  const posAfterMove = await page.evaluate(() => window.__ULG_CRAFT__.getPlayerPos());
  expect(Math.hypot(posAfterMove[0] - posBeforeMove[0], posAfterMove[2] - posBeforeMove[2])).toBeGreaterThan(0.2);

  const mutedOn = await page.evaluate(() => window.__ULG_CRAFT__.toggleAudio());
  const mutedOff = await page.evaluate(() => window.__ULG_CRAFT__.toggleAudio());
  expect(mutedOn).toBe(true);
  expect(mutedOff).toBe(false);

  expect(pageErrors, `pageErrors: ${pageErrors.join('\n')}`).toEqual([]);
  const fatal = consoleErrors.filter((e) => !e.includes('favicon'));
  expect(fatal, `consoleErrors: ${fatal.join('\n')}`).toEqual([]);
});
