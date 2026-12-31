import { test, expect } from '@playwright/test';

test('ULG-Fortress M4 runs full PeerCompute Agent OS, dwarf conversations, floodgates & ULG2 multiphysics', async ({ page }) => {
  test.setTimeout(240_000);
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  await page.goto('/fortress.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__ULG_FORTRESS__ && window.__ULG_FORTRESS__.ready), {
    timeout: 60_000
  });
  await page.waitForFunction(
    () => {
      const s = window.__ULG_FORTRESS__?.brainStats?.status;
      return s === 'ready' || s === 'error';
    },
    { timeout: 150_000 }
  );

  const afterLoad = await page.evaluate(() => window.__ULG_FORTRESS__.brainStats);
  console.log('ULG-Fortress M4 load state:', JSON.stringify(afterLoad, null, 2));
  expect(afterLoad.status, `brain error: ${afterLoad.lastError || afterLoad.statusMessage}`).toBe('ready');
  expect(afterLoad.storesReady).toBe(true);

  await page.screenshot({ path: 'test-results/fortress-01-overview.png' });

  await page.waitForFunction(
    () => (window.__ULG_FORTRESS__?.brainStats?.llmDecisionsCount || 0) >= 2,
    { timeout: 120_000 }
  );

  // Send Overseer Order and verify clean JSON speech + PeerCompute memory + goal plan
  const orderReply = await page.evaluate(() =>
    window.__ULG_FORTRESS__.sendOverseerOrder(0, 'Mine the hematite iron ore vein and reinforce the ceiling')
  );
  console.log('ULG-Fortress M4 Overseer LLM reply:', JSON.stringify(orderReply, null, 2));
  expect(orderReply).not.toBeNull();
  expect(orderReply.thought.length).toBeGreaterThan(2);
  expect(orderReply.speech.includes('{')).toBe(false);

  // Trigger real 2-turn dwarf-to-dwarf local LLM conversation
  const conv = await page.evaluate(() =>
    window.__ULG_FORTRESS__.triggerDwarfConversation(0, 1, 'Discuss roof stress and iron smelting')
  );
  console.log('ULG-Fortress M4 Conversation:', JSON.stringify(conv, null, 2));
  expect(conv).not.toBeNull();
  expect(conv.turns.length).toBe(2);
  expect(conv.turns[0].speech.includes('{')).toBe(false);
  expect(conv.turns[1].speech.includes('{')).toBe(false);

  // Drop Z-level slice to view Great Hall workshops, stairwell & toggle aquifer floodgates
  await page.evaluate(() => {
    window.__ULG_FORTRESS__.setActiveZ(12);
    window.__ULG_FORTRESS__.toggleFloodgate();
  });
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/fortress-02-underground-zslice.png' });

  // Trigger ULG2 cave-in + forge smelt + magma-water steam eruption
  await page.evaluate(() => {
    window.__ULG_FORTRESS__.triggerCaveIn();
    window.__ULG_FORTRESS__.triggerForgeSmelt();
    window.__ULG_FORTRESS__.triggerSteamBreach();
  });
  await page.waitForTimeout(3200);

  const finalState = await page.evaluate(() => ({
    uncapturedErrors: window.__ULG_FORTRESS__.uncapturedErrors,
    brainStats: window.__ULG_FORTRESS__.brainStats,
    physicsStats: window.__ULG_FORTRESS__.physicsStats
  }));
  console.log('ULG-Fortress M4 final state:', JSON.stringify(finalState, null, 2));

  expect(finalState.uncapturedErrors).toEqual([]);
  expect(finalState.brainStats.storesReady).toBe(true);
  expect(finalState.brainStats.llmDecisionsCount).toBeGreaterThanOrEqual(2);
  expect(finalState.brainStats.memoryEpisodesCount).toBeGreaterThanOrEqual(2);
  expect(finalState.brainStats.goalPlansCount).toBeGreaterThanOrEqual(1);
  expect(finalState.brainStats.conversationsCount).toBeGreaterThanOrEqual(1);
  expect(finalState.brainStats.tokensGenerated).toBeGreaterThan(15);
  expect(finalState.physicsStats.caveIns).toBeGreaterThanOrEqual(1);
  expect(finalState.physicsStats.smeltedIngots).toBeGreaterThanOrEqual(1);
  expect(finalState.physicsStats.telemetry.solidWallCoupled).toBe(true);
  expect(finalState.physicsStats.telemetry.lawGraph?.operatorCount).toBeGreaterThanOrEqual(4);
  expect(finalState.physicsStats.telemetry.totalSpawned).toBeGreaterThan(0);
  await page.screenshot({ path: 'test-results/fortress-03-cavein-physics.png' });

  // Switch to Thermal IR EM-spectrum visor, then stereoscopic tabletop diorama SBS preview
  await page.evaluate(() => window.__ULG_FORTRESS__.setVisorPreset('ir'));
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'test-results/fortress-04-thermal-visor.png' });

  await page.evaluate(() => {
    window.__ULG_FORTRESS__.setVisorPreset('vis');
    window.__ULG_FORTRESS__.webxr.setStereoPreview(true);
  });
  await page.waitForTimeout(500);
  const xrFort = await page.evaluate(() => {
    const rightEl = document.querySelector('.fort-right');
    const touchEl = document.querySelector('.ulg-touch-toggle');
    return {
      mode: window.__ULG_FORTRESS__.webxr.getMode(),
      stereo: window.__ULG_FORTRESS__.webxr.isStereoActive(),
      stereoCls: document.body.classList.contains('fortress-stereo'),
      rightHidden: rightEl ? getComputedStyle(rightEl).display === 'none' : false,
      touchHidden: touchEl ? getComputedStyle(touchEl).display === 'none' : true,
      uncapturedErrors: window.__ULG_FORTRESS__.uncapturedErrors
    };
  });
  expect(xrFort.mode).toBe('stereo-preview');
  expect(xrFort.stereo).toBe(true);
  expect(xrFort.stereoCls).toBe(true);
  expect(xrFort.rightHidden).toBe(true);
  expect(xrFort.touchHidden).toBe(true);
  expect(xrFort.uncapturedErrors).toEqual([]);
  await page.screenshot({ path: 'test-results/fortress-05-sbs-stereo.png' });
  await page.evaluate(() => window.__ULG_FORTRESS__.webxr.setStereoPreview(false));

  expect(pageErrors, `pageErrors: ${pageErrors.join('\n')}`).toEqual([]);
  const fatal = consoleErrors.filter((e) => !e.includes('favicon'));
  expect(fatal, `consoleErrors: ${fatal.join('\n')}`).toEqual([]);
});
