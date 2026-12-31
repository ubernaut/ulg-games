import { test, expect } from '@playwright/test';
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const VIDEO_DIR = join(process.cwd(), 'test-results', 'videos');
mkdirSync(VIDEO_DIR, { recursive: true });

async function saveFinalVideo(page, context, fileName) {
  const video = page.video();
  await context.close();
  if (video) {
    const src = await video.path();
    copyFileSync(src, join(VIDEO_DIR, fileName));
  }
}

test('Videocap playtest: ULG-Quake interactive corridor run, blast, lightning & IR visor', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } }
  });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

  await page.goto('/quake.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ULG_QUAKE__ && window.__ULG_QUAKE__.ready), { timeout: 60_000 });
  await page.waitForTimeout(700);

  await page.keyboard.down('KeyW');
  await page.waitForTimeout(700);
  await page.keyboard.down('KeyD');
  await page.keyboard.press('Space');
  await page.waitForTimeout(500);
  await page.keyboard.up('KeyD');
  await page.keyboard.up('KeyW');

  await page.evaluate(() => {
    window.__ULG_QUAKE__.spawnProps();
    window.__ULG_QUAKE__.giveArsenal();
  });
  await page.keyboard.press('KeyF'); // toggle flashlight
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__ULG_QUAKE__.triggerTestBlast());
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.__ULG_QUAKE__.triggerLightningArc());
  await page.waitForTimeout(700);
  await page.keyboard.press('KeyV'); // switch to IR visor
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    window.__ULG_QUAKE__.setVisor('vis');
    window.__ULG_QUAKE__.webxr.setStereoPreview(true);
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__ULG_QUAKE__.webxr.setStereoPreview(false));
  await page.waitForTimeout(300);

  const info = await page.evaluate(() => ({
    frames: window.__ULG_QUAKE__.frames,
    uncapturedErrors: window.__ULG_QUAKE__.uncapturedErrors,
    carved: window.__ULG_QUAKE__.destructionStats?.carvedCellCount || 0,
    detonated: window.__ULG_QUAKE__.propsStats?.detonatedProps || 0
  }));
  await saveFinalVideo(page, context, 'quake-loop.webm');

  expect(info.uncapturedErrors).toEqual([]);
  expect(info.frames).toBeGreaterThan(60);
  expect(pageErrors).toEqual([]);
  const fatal = consoleErrors.filter((e) => !e.includes('favicon') && !e.includes('AudioContext'));
  expect(fatal).toEqual([]);
});

test('Videocap playtest: ULG-Craft movement, Forge drawer, collapse, chemistry & sunset', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } }
  });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

  await page.goto('/voxelcraft.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ULG_CRAFT__ && window.__ULG_CRAFT__.ready), { timeout: 60_000 });
  await page.waitForTimeout(700);

  await page.keyboard.down('KeyW');
  await page.keyboard.press('Space');
  await page.waitForTimeout(600);
  await page.keyboard.down('KeyA');
  await page.waitForTimeout(400);
  await page.keyboard.up('KeyA');
  await page.keyboard.up('KeyW');

  await page.keyboard.press('KeyC'); // open Forge & Craft drawer
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    window.__ULG_CRAFT__.smeltRecipe('smelt_iron');
    window.__ULG_CRAFT__.craftPickaxe('Fe');
  });
  await page.waitForTimeout(500);
  await page.keyboard.press('KeyC'); // close drawer
  await page.waitForTimeout(400);

  await page.evaluate(() => window.__ULG_CRAFT__.triggerCollapseDemo());
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    window.__ULG_CRAFT__.triggerSodiumWaterDemo();
    window.__ULG_CRAFT__.triggerThermiteDemo();
  });
  await page.waitForTimeout(1100);
  await page.keyboard.press('KeyN'); // sunset
  await page.waitForTimeout(700);
  await page.keyboard.press('KeyV'); // IR visor
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    window.__ULG_CRAFT__.setVisorPreset('vis');
    window.__ULG_CRAFT__.webxr.setStereoPreview(true);
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__ULG_CRAFT__.webxr.setStereoPreview(false));
  await page.waitForTimeout(300);

  const info = await page.evaluate(() => ({
    frames: window.__ULG_CRAFT__.frames,
    uncapturedErrors: window.__ULG_CRAFT__.uncapturedErrors
  }));
  await saveFinalVideo(page, context, 'voxelcraft-loop.webm');

  expect(info.uncapturedErrors).toEqual([]);
  expect(info.frames).toBeGreaterThan(60);
  expect(pageErrors).toEqual([]);
  const fatal = consoleErrors.filter((e) => !e.includes('favicon') && !e.includes('AudioContext'));
  expect(fatal).toEqual([]);
});

test('Videocap playtest: ULG-Fortress LLM boot, pan, Z-slice, floodgate, chat & cave-in', async ({ browser, baseURL }) => {
  test.setTimeout(240_000);
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } }
  });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

  await page.goto('/fortress.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ULG_FORTRESS__ && window.__ULG_FORTRESS__.ready), { timeout: 60_000 });
  await page.waitForFunction(() => {
    const s = window.__ULG_FORTRESS__?.brainStats?.status;
    return s === 'ready' || s === 'error';
  }, { timeout: 150_000 });
  await page.waitForFunction(() => (window.__ULG_FORTRESS__?.brainStats?.llmDecisionsCount || 0) >= 2, { timeout: 120_000 });

  await page.keyboard.down('KeyW');
  await page.waitForTimeout(450);
  await page.keyboard.up('KeyW');
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(450);
  await page.keyboard.up('KeyD');

  await page.evaluate(() => {
    window.__ULG_FORTRESS__.setActiveZ(10);
    window.__ULG_FORTRESS__.toggleFloodgate();
  });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    window.__ULG_FORTRESS__.setActiveZ(12);
    window.__ULG_FORTRESS__.sendOverseerOrder(0, 'Brace the hall ceiling and smelt iron ore');
  });
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    window.__ULG_FORTRESS__.triggerCaveIn();
    window.__ULG_FORTRESS__.triggerForgeSmelt();
    window.__ULG_FORTRESS__.triggerSteamBreach();
  });
  await page.waitForTimeout(1600);
  await page.keyboard.press('KeyV');
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    window.__ULG_FORTRESS__.setVisorPreset('vis');
    window.__ULG_FORTRESS__.webxr.setStereoPreview(true);
  });
  await page.waitForTimeout(1600);
  await page.evaluate(() => window.__ULG_FORTRESS__.webxr.setStereoPreview(false));
  await page.waitForTimeout(300);

  const info = await page.evaluate(() => ({
    uncapturedErrors: window.__ULG_FORTRESS__.uncapturedErrors,
    status: window.__ULG_FORTRESS__.brainStats?.status,
    decisions: window.__ULG_FORTRESS__.brainStats?.llmDecisionsCount || 0
  }));
  await saveFinalVideo(page, context, 'fortress-loop.webm');

  expect(info.status).toBe('ready');
  expect(info.decisions).toBeGreaterThanOrEqual(2);
  expect(info.uncapturedErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
  const fatal = consoleErrors.filter((e) => !e.includes('favicon') && !e.includes('AudioContext'));
  expect(fatal).toEqual([]);
});

test('Videocap playtest: ULG-Rash nitro run, weave, punch/kick, garage, crash & Sierra swap', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } }
  });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

  await page.goto('/roadrash.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ULG_ROADRASH__ && window.__ULG_ROADRASH__.ready), { timeout: 60_000 });
  await page.waitForTimeout(500);

  await page.keyboard.down('KeyW');
  await page.keyboard.down('ShiftLeft');
  await page.waitForTimeout(800);
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(450);
  await page.keyboard.up('KeyD');
  await page.keyboard.press('Space'); // punch
  await page.waitForTimeout(350);
  await page.keyboard.down('KeyA');
  await page.waitForTimeout(450);
  await page.keyboard.up('KeyA');
  await page.keyboard.press('KeyK'); // kick
  await page.waitForTimeout(500);
  await page.keyboard.up('ShiftLeft');
  await page.keyboard.up('KeyW');

  await page.keyboard.press('KeyG'); // open garage briefly
  await page.waitForTimeout(500);
  await page.keyboard.press('KeyG'); // close garage
  await page.waitForTimeout(300);

  await page.evaluate(() => window.__ULG_ROADRASH__.triggerCrashDemo());
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.__ULG_ROADRASH__.selectTrack('sierra'));
  await page.waitForTimeout(800);
  await page.keyboard.press('KeyV'); // real GLSL LWIR IR visor
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    window.__ULG_ROADRASH__.setVisor('vis');
    window.__ULG_ROADRASH__.webxr.setStereoPreview(true);
  });
  await page.keyboard.down('KeyW');
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(700);
  await page.keyboard.up('KeyD');
  await page.keyboard.down('KeyA');
  await page.waitForTimeout(600);
  await page.keyboard.up('KeyA');
  await page.keyboard.up('KeyW');
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__ULG_ROADRASH__.webxr.setStereoPreview(false));
  await page.waitForTimeout(300);

  const info = await page.evaluate(() => ({
    uncapturedErrors: window.__ULG_ROADRASH__.uncapturedErrors,
    wipeouts: window.__ULG_ROADRASH__.wipeouts,
    frames: window.__ULG_ROADRASH__.frames,
    trackId: window.__ULG_ROADRASH__.trackId
  }));
  await saveFinalVideo(page, context, 'roadrash-loop.webm');

  expect(info.uncapturedErrors).toEqual([]);
  expect(info.frames).toBeGreaterThan(60);
  expect(info.trackId).toBe('sierra');
  expect(pageErrors).toEqual([]);
  const fatal = consoleErrors.filter((e) => !e.includes('favicon') && !e.includes('AudioContext'));
  expect(fatal).toEqual([]);
});
