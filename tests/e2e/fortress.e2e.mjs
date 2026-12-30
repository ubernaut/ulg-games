import { test, expect } from '@playwright/test';

test('ULG-Fortress runs real PeerCompute local GGUF dwarf AI + ULG2 cave-in/forge/steam physics', async ({ page }) => {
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
  // Wait for real PeerCompute local GGUF model (Qwen2.5-0.5B Q4_K_M) to finish loading OR fail explicitly
  await page.waitForFunction(
    () => {
      const s = window.__ULG_FORTRESS__?.brainStats?.status;
      return s === 'ready' || s === 'error';
    },
    { timeout: 150_000 }
  );

  const afterLoad = await page.evaluate(() => window.__ULG_FORTRESS__.brainStats);
  console.log('ULG-Fortress PeerCompute load state:', JSON.stringify(afterLoad, null, 2));
  expect(afterLoad.status, `brain error: ${afterLoad.lastError || afterLoad.statusMessage}`).toBe('ready');

  await page.screenshot({ path: 'test-results/fortress-01-overview.png' });

  // Wait for at least 2 real autonomous local LLM dwarf decisions
  await page.waitForFunction(
    () => (window.__ULG_FORTRESS__?.brainStats?.llmDecisionsCount || 0) >= 2,
    { timeout: 120_000 }
  );

  // Send an explicit Overseer Order and await a real local model response
  const orderReply = await page.evaluate(() =>
    window.__ULG_FORTRESS__.sendOverseerOrder(0, 'Mine the hematite iron ore vein and reinforce the ceiling')
  );
  console.log('ULG-Fortress Overseer LLM reply:', JSON.stringify(orderReply, null, 2));
  expect(orderReply).not.toBeNull();
  expect(orderReply.thought.length).toBeGreaterThan(2);

  // Drop Z-level slice to view underground hall, forge, ore veins & aquifer
  await page.evaluate(() => window.__ULG_FORTRESS__.setActiveZ(11));
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/fortress-02-underground-zslice.png' });

  // Trigger real ULG2 physics: cave-in + forge smelt + magma-water steam eruption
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
  console.log('ULG-Fortress final state:', JSON.stringify(finalState, null, 2));

  expect(finalState.uncapturedErrors).toEqual([]);
  expect(finalState.brainStats.llmDecisionsCount).toBeGreaterThanOrEqual(2);
  expect(finalState.brainStats.tokensGenerated).toBeGreaterThan(10);
  expect(finalState.physicsStats.caveIns).toBeGreaterThanOrEqual(1);
  expect(finalState.physicsStats.smeltedIngots).toBeGreaterThanOrEqual(1);
  expect(finalState.physicsStats.telemetry.totalSpawned).toBeGreaterThan(0);
  await page.screenshot({ path: 'test-results/fortress-03-cavein-physics.png' });

  expect(pageErrors, `pageErrors: ${pageErrors.join('\n')}`).toEqual([]);
  const fatal = consoleErrors.filter((e) => !e.includes('favicon'));
  expect(fatal, `consoleErrors: ${fatal.join('\n')}`).toEqual([]);
});
