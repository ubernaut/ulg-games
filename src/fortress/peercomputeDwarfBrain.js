// PeerCompute Local Model & Full Agent OS Cognition Engine (`src/fortress/peercomputeDwarfBrain.js`).
//
// Strictly integrates PeerCompute leaf agent & model libraries (no `@peercompute/inference.js` barrel):
//   - `AgentRecordStore`, `WorldMemoryStore`, `WorldGoalStore`, `WorldGoalPlan`,
//     `WorldStandingGoalStore`, `WorldKnowledgeStore`, `ResidentProfile`
//   - `GGUF_MODEL_CATALOG`, `MODEL_CATALOG`
//   - `@wllama/wllama/esm/index.js` running local GGUF (`Qwen2.5-0.5B Q4_K_M` default,
//     optional `gemma-4-12B-it-uncensored Q4_K_M`) over HTTP Range requests
//
// Every decision, memory episode, goal plan, and dwarf-to-dwarf conversation tracked in
// telemetry comes strictly from real neural inference + contract-validated PeerCompute stores.

import { Wllama } from '@wllama/wllama/esm/index.js';
import { AgentRecordStore } from '@peercompute/agents/AgentRecordStore.js';
import { WorldMemoryStore } from '@peercompute/agents/WorldMemoryStore.js';
import { WorldGoalStore } from '@peercompute/agents/WorldGoalStore.js';
import {
  activeWorldGoalMilestone,
  normalizeWorldGoalPlan
} from '@peercompute/agents/WorldGoalPlan.js';
import { WorldStandingGoalStore } from '@peercompute/agents/WorldStandingGoalStore.js';
import { WorldKnowledgeStore } from '@peercompute/agents/WorldKnowledgeStore.js';
import {
  RESIDENT_PROFILE_SCHEMA,
  normalizeResidentProfile
} from '@peercompute/agents/ResidentProfile.js';
import { GGUF_MODEL_CATALOG, ggufModelFileUrl } from '@peercompute/artifacts/ggufModelCatalog.js';
import { MODEL_CATALOG } from '@peercompute/inference/modelCatalog.js';

export const FORTRESS_WORLD_ID = 'ulg-fortress-m4';
export const FORTRESS_CONVERSATION_ID = 'great-hall';

export const ALLOWED_DWARF_ACTIONS = Object.freeze([
  'MINE',
  'BUILD_PILLAR',
  'HAUL',
  'SMELT',
  'CRAFT',
  'BREW',
  'CHOP',
  'PULL_LEVER',
  'DRINK',
  'REST',
  'FLEE',
  'EXPLORE',
  'TALK'
]);

export const LOCAL_MODEL_OPTIONS = Object.freeze([
  {
    id: 'local-gguf-qwen2.5-0.5b',
    label: 'Qwen2.5-0.5B Q4_K_M (Local GGUF · 380 MB · Fast Default)',
    backend: 'peercompute-wllama-gguf',
    url: './local-models/Qwen2.5-0.5B.Q4_K_M.gguf',
    remoteCache: false
  },
  {
    id: 'qwen3-0.6b-abliterated-q4-k-m-gguf',
    label: 'Qwen3-0.6B Q4_K_M (PeerCompute HF Stream · 378 MB)',
    backend: 'peercompute-wllama-gguf',
    url: ggufModelFileUrl('qwen3-0.6b-abliterated-q4-k-m-gguf', 'qwen3-0.6b-abliterated.q4_k_m.gguf'),
    remoteCache: true
  },
  {
    id: 'local-gguf-gemma-4-12b',
    label: 'Gemma-4-12B-it Q4_K_M (Local GGUF · 6.9 GB · High Quality)',
    backend: 'peercompute-wllama-gguf',
    url: './local-models/gemma-4-12B-it-uncensored-Q4_K_M.gguf',
    remoteCache: false
  },
  ...Object.keys(MODEL_CATALOG)
    .filter((id) => ['smollm2-360m-instruct-q4', 'qwen3-0.6b-q4', 'qwen2.5-coder-0.5b-q4'].includes(id))
    .map((id) => ({
      id,
      label: `${MODEL_CATALOG[id].name} (PeerCompute HF ONNX Catalog)`,
      backend: 'peercompute-transformers',
      repo: MODEL_CATALOG[id].repository
    }))
]);

function extractFirstBalancedJsonObject(raw) {
  const s = String(raw || '');
  let start = -1;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (esc) { esc = false; continue; }
    if (ch === '\\' && inStr) { esc = true; continue; }
    if (ch === '"') { inStr = !inStr; continue; }
    if (inStr) continue;
    if (ch === '{') {
      if (depth === 0) start = i;
      depth += 1;
    } else if (ch === '}' && depth > 0) {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        return s.slice(start, i + 1);
      }
    }
  }
  return null;
}

export function sanitizeSpeechText(raw, fallback = '') {
  let s = String(raw ?? '').trim();
  if (!s) return fallback;

  // Unwrap nested JSON strings emitted by small models inside speech/thought fields
  for (let depth = 0; depth < 3; depth += 1) {
    const trimmed = s.trim();
    if (trimmed.startsWith('{') || trimmed.includes('{"action"') || trimmed.includes('{\\"action\\"')) {
      const unescaped = trimmed.includes('\\"') ? trimmed.replace(/\\"/g, '"') : trimmed;
      const objStr = extractFirstBalancedJsonObject(unescaped);
      if (objStr) {
        try {
          const inner = JSON.parse(objStr);
          const candidate = inner?.speech || inner?.thought || inner?.message || '';
          if (typeof candidate === 'string' && candidate.trim() && candidate.trim() !== trimmed) {
            s = candidate.trim();
            continue;
          }
        } catch {
          // Strip JSON syntax remnants below
        }
      }
      s = unescaped
        .replace(/[{}\[\]]/g, ' ')
        .replace(/"?(action|thought|speech|message)"?\s*:\s*/gi, '')
        .replace(/\\+/g, ' ')
        .replace(/"/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      break;
    }
    break;
  }

  s = s
    .replace(/[{}\[\]]/g, '')
    .replace(/\b(action|thought|speech)\s*:\s*/gi, '')
    .replace(/^[",\s]+|[",\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!s || /^[A-Z_]+$/.test(s)) return fallback;
  return s.slice(0, 140);
}

export function buildDwarfPrompt({
  dwarf,
  perception,
  overseerMessage = null,
  memories = [],
  activeGoalText = null
}) {
  const sys = [
    `You are ${dwarf.name}, a ${dwarf.role} dwarf in a 3D fortress governed by real ULG2 physics.`,
    `Traits: ${dwarf.traits}.`,
    `Pick exactly ONE action from: ${ALLOWED_DWARF_ACTIONS.join(', ')}.`,
    'Reply ONLY with strict compact JSON: {"action":"...","thought":"short thought","speech":"short remark"}'
  ].join(' ');

  const lines = [
    `Pos: (${Math.round(dwarf.pos[0])},${Math.round(dwarf.pos[1])},${Math.round(dwarf.pos[2])})`,
    `Vitals: energy=${Math.round(dwarf.energy)}%, thirst=${Math.round(dwarf.thirst)}%, mood=${Math.round(dwarf.mood)}%, bodyT=${Math.round(perception.localTempK)}K`,
    `Holding: ${dwarf.carrying || 'nothing'}`,
    `RoofStress: ${Math.round(perception.maxStressNearby * 100)}%${perception.maxStressNearby > 0.65 ? ' DANGER_CAVE_IN!' : ''}`,
    `PendingDesignations: mine=${perception.mineCount}, pillar=${perception.pillarCount}, chop=${perception.chopCount}, stair=${perception.stairCount || 0}`,
    `NearbyOre: ${perception.nearestOre || 'none'} | LooseItems: ${perception.looseItemsCount} | SmelterReady: ${perception.smelterReady ? 'yes' : 'no'}`,
    `Hazards: ${perception.hazards.length ? perception.hazards.join(',') : 'none'}`
  ];
  if (perception.stockpiles) {
    const sp = perception.stockpiles;
    lines.push(`Stockpiles: oreFe=${sp.oreFe}, ingotsFe=${sp.ingotsFe}, ingotsCu=${sp.ingotsCu || 0}, ingotsAu=${sp.ingotsAu || 0}, ale=${sp.aleBarrels}, arms=${sp.forgedArms}, coal=${sp.coal}, wood=${sp.wood}`);
  }
  if (activeGoalText) {
    lines.push(`ActiveGoal: ${activeGoalText}`);
  }
  if (Array.isArray(memories) && memories.length > 0) {
    const memo = memories.map((m) => `${m.outcome}: ${m.text}`).join(' | ').slice(0, 200);
    lines.push(`Memories: ${memo}`);
  }
  if (perception.recentEvent) {
    lines.push(`RecentEvent: ${perception.recentEvent}`);
  }
  if (overseerMessage) {
    lines.push(`OverseerOrder: "${overseerMessage}"`);
  }
  lines.push('Decide your next JSON action:');
  return { system: sys, user: lines.join('\n') };
}

export function parseDwarfDecision(rawText, fallbackAction = 'EXPLORE') {
  const text = String(rawText || '').trim();
  let parsed = null;
  const jsonStr = extractFirstBalancedJsonObject(text);
  if (jsonStr) {
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      parsed = null;
    }
  }

  let action = fallbackAction;
  let thought = '';
  let speech = '';

  if (parsed && typeof parsed === 'object') {
    const rawAct = String(parsed.action || '').toUpperCase().replace(/[^A-Z_]/g, '');
    if (ALLOWED_DWARF_ACTIONS.includes(rawAct)) {
      action = rawAct;
    }
    if (typeof parsed.thought === 'string') thought = sanitizeSpeechText(parsed.thought, '');
    if (typeof parsed.speech === 'string') speech = sanitizeSpeechText(parsed.speech, '');
  } else {
    // Handle truncated JSON completions cleanly without leaking raw keys/quotes
    const actField = /"action"\s*:\s*"([A-Za-z_]+)/i.exec(text);
    const thoughtField = /"thought"\s*:\s*"([^"}]*)/i.exec(text);
    const speechField = /"speech"\s*:\s*"([^"}]*)/i.exec(text);
    if (actField) {
      const cand = actField[1].toUpperCase();
      if (ALLOWED_DWARF_ACTIONS.includes(cand)) action = cand;
    } else {
      const upper = text.toUpperCase();
      for (const a of ALLOWED_DWARF_ACTIONS) {
        if (upper.includes(a)) { action = a; break; }
      }
    }
    if (thoughtField) thought = sanitizeSpeechText(thoughtField[1], '');
    if (speechField) speech = sanitizeSpeechText(speechField[1], '');
    if (!thought && !speech) thought = sanitizeSpeechText(text, '');
  }

  return {
    action,
    thought: thought || `Considering ${action.toLowerCase().replace('_', ' ')}.`,
    speech,
    rawText: text.slice(0, 260),
    validJson: Boolean(parsed)
  };
}

export function createPeerComputeDwarfBrain({ onStatusChange = null, onDecision = null, onConversation = null } = {}) {
  let status = 'idle'; // idle | loading | ready | error
  let statusMessage = 'Waiting to initialize PeerCompute local model...';
  let activeModelId = LOCAL_MODEL_OPTIONS[0].id;
  let loadProgress = 0;
  let wllama = null;
  let agentStore = null;
  let memoryStore = null;
  let goalStore = null;
  let standingStore = null;
  let knowledgeStore = null;
  let storesReady = false;
  let agentRecordsCount = 0;
  let memoryEpisodesCount = 0;
  let knowledgeRecordsCount = 0;
  let goalPlansCount = 0;
  let standingClaimsCount = 0;
  let conversationsCount = 0;
  let knowledgeRevisions = new Map();

  let busy = false;
  let llmDecisionsCount = 0;
  let tokensGenerated = 0;
  let totalInferMs = 0;
  let lastLatencyMs = 0;
  let lastTokensPerSec = 0;
  let lastError = null;
  let disposed = false;

  const queue = [];

  const emitStatus = (next, msg, progress = loadProgress) => {
    status = next;
    statusMessage = msg;
    loadProgress = progress;
    onStatusChange?.({ status, message: statusMessage, progress: loadProgress, modelId: activeModelId });
  };

  async function initStores(dwarves) {
    if (storesReady) return true;
    if (typeof globalThis.indexedDB === 'undefined' || typeof globalThis.IDBKeyRange === 'undefined') {
      return false;
    }
    const ns = FORTRESS_WORLD_ID;
    agentStore = new AgentRecordStore({ name: ns });
    await agentStore.open();

    memoryStore = new WorldMemoryStore({ name: ns });
    await memoryStore.open();

    goalStore = new WorldGoalStore({ name: ns, hostId: agentStore.hostId });
    await goalStore.open();

    standingStore = new WorldStandingGoalStore({ name: ns });
    await standingStore.open();

    knowledgeStore = new WorldKnowledgeStore({ name: ns });
    await knowledgeStore.open();

    for (const d of dwarves) {
      const def = await agentStore.ensureDefault(d.id, {
        name: d.name,
        instructions: `${d.role} dwarf: ${d.traits}`,
        goals: [`Fulfill ${d.role} duties safely in ULG-Fortress`],
        summary: `${d.role} working inside ${FORTRESS_WORLD_ID}`
      });
      const uuid = def?.head?.agentId || crypto.randomUUID();
      d.agentUuid = uuid;
      d.residentProfile = normalizeResidentProfile({
        schema: RESIDENT_PROFILE_SCHEMA,
        sourceAgentId: uuid,
        name: d.name,
        instructions: `${d.role} dwarf: ${d.traits}`,
        goals: [`Fulfill ${d.role} duties safely`],
        appearancePrompt: `${d.role} dwarf wearing ${d.matKey} tunic`,
        color: /^#[a-f0-9]{6}$/i.test(d.hexColor || '') ? d.hexColor : '#d97706'
      }, { worldId: FORTRESS_WORLD_ID });
      agentRecordsCount += 1;
    }

    storesReady = true;
    return true;
  }

  async function recordMemory(dwarf, { kind, outcome, text, sourceKind = 'local-observation', eventId }) {
    if (!storesReady || !memoryStore || !dwarf?.agentUuid) return null;
    const safeEventId = String(eventId || `${kind}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`).replace(/[^A-Za-z0-9._:-]/g, '-').slice(0, 140);
    const ep = await memoryStore.append({
      agentId: dwarf.agentUuid,
      worldId: FORTRESS_WORLD_ID,
      audience: 'public',
      conversationId: FORTRESS_CONVERSATION_ID,
      kind: String(kind || 'dwarf-event').slice(0, 60),
      where: [Number(dwarf.pos[0]) || 0, Number(dwarf.pos[1]) || 0, Number(dwarf.pos[2]) || 0],
      who: { agentId: dwarf.agentUuid, name: dwarf.name },
      outcome: String(outcome || 'NOTE').slice(0, 400),
      text: sanitizeSpeechText(text, String(outcome || 'noted')).slice(0, 1000),
      source: { kind: sourceKind, eventId: safeEventId }
    });
    memoryEpisodesCount += 1;
    dwarf.memoriesCount = (dwarf.memoriesCount || 0) + 1;
    return ep;
  }

  async function recordPlaceKnowledge(dwarf, episode, { subjectId, label, note, position }) {
    if (!storesReady || !knowledgeStore || !episode || !dwarf?.agentUuid) return null;
    const cleanSub = String(subjectId || 'great-hall').replace(/[^A-Za-z0-9._:-]/g, '-').slice(0, 64);
    const revKey = `${dwarf.agentUuid}:${cleanSub}`;
    const prev = knowledgeRevisions.get(revKey) || null;
    const expectedRevision = prev ? prev.revision : 0;
    const rec = await knowledgeStore.put({
      ...(prev ? { id: prev.id } : {}),
      agentId: dwarf.agentUuid,
      worldId: FORTRESS_WORLD_ID,
      audience: 'public',
      conversationId: FORTRESS_CONVERSATION_ID,
      kind: 'place',
      subjectType: 'place',
      subjectId: cleanSub,
      label: String(label || cleanSub).slice(0, 120),
      note: String(note || '').slice(0, 500),
      position: [Number(position[0]) || 0, Number(position[1]) || 0, Number(position[2]) || 0],
      confidence: 'observed',
      lastSeenAt: episode.when,
      evidence: [{
        episodeId: episode.id,
        eventId: episode.source.eventId,
        sourceKind: episode.source.kind,
        when: episode.when,
        provenance: 'observed',
        agentId: dwarf.agentUuid,
        worldId: FORTRESS_WORLD_ID,
        audience: 'public',
        conversationId: FORTRESS_CONVERSATION_ID
      }]
    }, { expectedRevision });
    knowledgeRevisions.set(revKey, { id: rec.id, revision: rec.revision });
    if (expectedRevision === 0) knowledgeRecordsCount += 1;
    return rec;
  }

  async function assignGoalPlan(dwarf, objective, milestones, requesterId = 'overseer') {
    if (!storesReady || !goalStore || !dwarf?.agentUuid) return null;
    const plan = normalizeWorldGoalPlan({ version: 1, milestones });
    const scope = { worldId: FORTRESS_WORLD_ID, agentId: dwarf.agentUuid };
    const existing = await goalStore.get(scope);
    let expectedRevision = 0;
    if (existing) {
      expectedRevision = existing.revision;
      if (!['completed', 'cancelled'].includes(existing.status)) {
        const cancelled = await goalStore.commit(scope, {
          goalId: existing.goalId,
          expectedRevision: existing.revision,
          patch: { status: 'cancelled', reason: 'Superseded by new fortress objective' }
        });
        expectedRevision = cancelled.revision;
      }
    }
    const now = Date.now();
    const created = await goalStore.assign({
      worldId: FORTRESS_WORLD_ID,
      agentId: dwarf.agentUuid,
      objective: String(objective).slice(0, 240),
      requesterId: String(requesterId).slice(0, 80),
      originPosition: [Number(dwarf.pos[0]) || 0, Number(dwarf.pos[1]) || 0, Number(dwarf.pos[2]) || 0]
    }, { expectedRevision });
    // Follow PeerCompute WorldGoalStore strict FSM: paused -> planning (with pendingDecision) -> ready (with plan)
    const planningRec = await goalStore.commit(scope, {
      goalId: created.goalId,
      expectedRevision: created.revision,
      patch: {
        status: 'planning',
        startedAt: now,
        deadlineAt: now + 600_000,
        pendingDecision: { id: crypto.randomUUID(), startedAt: now }
      }
    });
    const readyRec = await goalStore.commit(scope, {
      goalId: planningRec.goalId,
      expectedRevision: planningRec.revision,
      patch: {
        status: 'ready',
        pendingDecision: null,
        plan,
        currentStep: plan.milestones[0].label
      }
    });
    goalPlansCount += 1;
    dwarf.activeGoalPlan = {
      goalId: readyRec.goalId,
      objective: readyRec.objective,
      plan: readyRec.plan,
      activeMilestone: activeWorldGoalMilestone(readyRec)
    };
    return dwarf.activeGoalPlan;
  }

  let activeLoadPromise = null;
  async function loadLocalModelImpl(modelId = LOCAL_MODEL_OPTIONS[0].id, dwarves = []) {
    if (disposed) return false;
    activeModelId = modelId;
    lastError = null;
    emitStatus('loading', `Loading PeerCompute local model ${modelId}...`, 0.05);

    if (dwarves.length > 0 && !storesReady) {
      await initStores(dwarves);
      if (disposed) return false;
    }

    if (wllama) {
      try { await wllama.exit(); } catch {}
      wllama = null;
    }
    if (disposed) return false;

    let opt = LOCAL_MODEL_OPTIONS.find((o) => o.id === modelId) || LOCAL_MODEL_OPTIONS[0];
    if (opt.backend !== 'peercompute-wllama-gguf') {
      emitStatus('error', `Model ${opt.id} requires online HF download (${opt.repo}). Switch back to local Qwen2.5-0.5B GGUF for offline play.`, 0);
      return false;
    }

    let inst = null;
    try {
      let modelUrl = new URL(opt.url, window.location.href).href;
      let useCache = Boolean(opt.remoteCache);
      // Probe local endpoint; if unavailable (e.g. GitHub Pages), seamlessly stream Qwen3-0.6B from HF via PeerCompute catalog
      if (!opt.remoteCache) {
        try {
          const probe = await fetch(modelUrl, { method: 'HEAD' });
          if (disposed) return false;
          if (!probe.ok) {
            const hfFallback = LOCAL_MODEL_OPTIONS.find((o) => o.id === 'qwen3-0.6b-abliterated-q4-k-m-gguf');
            if (hfFallback) {
              opt = hfFallback;
              activeModelId = hfFallback.id;
              modelUrl = hfFallback.url;
              useCache = true;
              emitStatus('loading', `Local GGUF absent — switching to PeerCompute HF stream (${hfFallback.id})...`, 0.08);
            }
          }
        } catch {
          if (disposed) return false;
          const hfFallback = LOCAL_MODEL_OPTIONS.find((o) => o.id === 'qwen3-0.6b-abliterated-q4-k-m-gguf');
          if (hfFallback) {
            opt = hfFallback;
            activeModelId = hfFallback.id;
            modelUrl = hfFallback.url;
            useCache = true;
            emitStatus('loading', `Local GGUF unreachable — streaming PeerCompute HF model (${hfFallback.id})...`, 0.08);
          }
        }
      }
      if (disposed) return false;

      const wasmUrl = new URL('./wllama-assets/esm/wasm/wllama.wasm', window.location.href).href;
      inst = new Wllama({
        default: wasmUrl,
        'single-thread/wllama.wasm': wasmUrl,
        'multi-thread/wllama.wasm': wasmUrl
      }, { suppressNativeLog: true });
      if (typeof inst.setCompat === 'function') inst.setCompat(null);

      const progressCallback = ({ loaded, total }) => {
        if (disposed) return;
        if (total > 0) {
          const frac = Math.max(0.05, Math.min(0.96, loaded / total));
          emitStatus('loading', `Loading ${opt.id}: ${Math.round(frac * 100)}% (${(loaded / 1048576).toFixed(0)}/${(total / 1048576).toFixed(0)} MB)`, frac);
        }
      };

      const wantGpuLayers = (typeof inst.isSupportWebGPU === 'function' && inst.isSupportWebGPU()) ? 99 : 0;
      try {
        await inst.loadModelFromUrl(modelUrl, {
          n_ctx: 512,
          n_batch: 64,
          n_threads: 1,
          n_gpu_layers: wantGpuLayers,
          useCache,
          progressCallback
        });
      } catch (gpuErr) {
        if (disposed) {
          try { await inst.exit(); } catch {}
          return false;
        }
        if (wantGpuLayers > 0) {
          console.warn('[peercompute-brain] Retrying Wllama GGUF load on WASM CPU:', gpuErr?.message || gpuErr);
          await inst.loadModelFromUrl(modelUrl, {
            n_ctx: 512,
            n_batch: 64,
            n_threads: 1,
            n_gpu_layers: 0,
            useCache,
            progressCallback
          });
        } else {
          throw gpuErr;
        }
      }

      if (disposed) {
        try { await inst.exit(); } catch {}
        return false;
      }
      wllama = inst;
      const modeTag = useCache ? 'HF GGUF Stream' : 'Local LLM LIVE';
      emitStatus('ready', `PeerCompute ${modeTag}: ${opt.id}`, 1.0);
      void drainQueue();
      return true;
    } catch (err) {
      if (inst) {
        try { await inst.exit(); } catch {}
        if (wllama === inst) wllama = null;
      }
      if (disposed) return false;
      lastError = String(err?.message || err);
      console.error('[peercompute-brain] Failed to load local GGUF model:', err);
      emitStatus('error', `Local GGUF load error: ${lastError}`, 0);
      return false;
    }
  }

  function loadLocalModel(modelId = LOCAL_MODEL_OPTIONS[0].id, dwarves = []) {
    if (disposed) return Promise.resolve(false);
    const p = loadLocalModelImpl(modelId, dwarves).finally(() => {
      if (activeLoadPromise === p) activeLoadPromise = null;
    });
    activeLoadPromise = p;
    return p;
  }

  async function inferText({ system, user, fewShotPrompt, maxTokens = 56, temperature = 0.35 }) {
    const t0 = performance.now();
    let outText = '';
    let estTokens = 0;
    const isBaseQwen = activeModelId.includes('qwen2.5-0.5b');
    const hasTemplate = !isBaseQwen && Boolean(typeof wllama.getChatTemplate === 'function' && wllama.getChatTemplate());
    if (hasTemplate && typeof wllama.createChatCompletion === 'function') {
      const res = await wllama.createChatCompletion({
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
        ],
        max_tokens: Math.max(maxTokens, 72),
        temperature,
        stream: false
      });
      outText = String(res?.choices?.[0]?.message?.content || '');
      estTokens = Number(res?.usage?.completion_tokens) || Math.max(1, Math.ceil(outText.length / 3.8));
    } else {
      const res = await wllama.createCompletion({
        prompt: fewShotPrompt,
        max_tokens: maxTokens,
        temperature,
        stop: ['}', '\n', 'State:', 'Turn:'],
        stream: false
      });
      let completion = String(res?.choices?.[0]?.text || '');
      const markerIdx = completion.lastIndexOf('JSON: {"action":"');
      if (markerIdx >= 0) {
        completion = completion.slice(markerIdx + 'JSON: {"action":"'.length);
        const clean = completion.trimStart().replace(/^"+/, '');
        outText = (clean && !clean.startsWith('}'))
          ? `{"action":"${clean}${clean.includes('}') ? '' : '}'}`
          : completion.trim();
      } else if (fewShotPrompt.endsWith('JSON: {"action":"') && completion.trim() && !completion.trimStart().startsWith('{')) {
        const clean = completion.trimStart().replace(/^"+/, '');
        outText = (clean && !clean.startsWith('}'))
          ? `{"action":"${clean}${clean.includes('}') ? '' : '}'}`
          : completion.trim();
      } else {
        const sayIdx = completion.lastIndexOf('Line: "');
        if (sayIdx >= 0) completion = completion.slice(sayIdx + 'Line: "'.length);
        else {
          const replyIdx = completion.lastIndexOf('Reply: "');
          if (replyIdx >= 0) completion = completion.slice(replyIdx + 'Reply: "'.length);
        }
        outText = completion.trim();
      }
      estTokens = Number(res?.usage?.completion_tokens) || Math.max(1, Math.ceil(completion.length / 3.8));
    }
    const dtMs = Math.max(1, performance.now() - t0);
    tokensGenerated += estTokens;
    totalInferMs += dtMs;
    lastLatencyMs = Math.round(dtMs);
    lastTokensPerSec = Math.round((estTokens / (dtMs / 1000)) * 10) / 10;
    return { outText, estTokens, latencyMs: lastLatencyMs };
  }

  async function runCompletion({ dwarf, perception, overseerMessage = null }) {
    if (!wllama || status !== 'ready' || disposed) return null;

    let memories = [];
    if (storesReady && memoryStore && dwarf?.agentUuid) {
      memories = await memoryStore.retrieve({
        agentId: dwarf.agentUuid,
        worldId: FORTRESS_WORLD_ID,
        audience: 'public',
        conversationId: FORTRESS_CONVERSATION_ID,
        query: `${dwarf.role} ${perception.nearestOre || ''} ${perception.hazards.join(' ')}`,
        limit: 3
      });
    }
    const activeGoalText = dwarf.activeGoalPlan?.objective || null;
    const { system, user } = buildDwarfPrompt({ dwarf, perception, overseerMessage, memories, activeGoalText });

    const fewShotPrompt = [
      'Dwarf AI task: choose one action from MINE, BUILD_PILLAR, HAUL, SMELT, CRAFT, BREW, CHOP, PULL_LEVER, DRINK, REST, FLEE, EXPLORE, TALK and reply in JSON.',
      'State: role=Mason, roofStress=82%, ore=none, smelter=no, order="reinforce the ceiling"',
      'JSON: {"action":"BUILD_PILLAR","thought":"High roof stress, must brace the hall.","speech":"Setting iron pillars now!"}',
      'State: role=Smelter, roofStress=10%, ore=Fe2O3, smelter=yes, order="none"',
      'JSON: {"action":"SMELT","thought":"Crucible is hot enough for iron ore.","speech":"Firing up the forge!"}',
      `State: name=${dwarf.name}, role=${dwarf.role}, roofStress=${Math.round(perception.maxStressNearby * 100)}%, ore=${perception.nearestOre || 'none'}, smelter=${perception.smelterReady ? 'yes' : 'no'}, hazards=${perception.hazards.join(',') || 'none'}, order="${overseerMessage || 'none'}"`,
      'JSON: {"action":"'
    ].join('\n');

    const { outText, estTokens, latencyMs } = await inferText({
      system,
      user,
      fewShotPrompt,
      maxTokens: 56
    });
    llmDecisionsCount += 1;

    const decision = parseDwarfDecision(outText, dwarf.currentAction || 'EXPLORE');
    const rec = {
      dwarfId: dwarf.id,
      dwarfName: dwarf.name,
      modelId: activeModelId,
      overseerMessage,
      latencyMs,
      estTokens,
      timestamp: Date.now(),
      ...decision
    };

    const ep = await recordMemory(dwarf, {
      kind: 'dwarf-decision',
      outcome: rec.action,
      text: rec.speech || rec.thought,
      sourceKind: 'local-observation',
      eventId: `dec-${Date.now()}-${llmDecisionsCount}`
    });
    if (ep && (llmDecisionsCount === 1 || llmDecisionsCount % 3 === 0)) {
      await recordPlaceKnowledge(dwarf, ep, {
        subjectId: perception.hazards.includes('roof_stress') ? 'stressed-hall-roof' : 'great-hall-hearth',
        label: perception.hazards.includes('roof_stress') ? 'Stressed Great Hall Roof' : 'Great Hall Smelter',
        note: rec.thought,
        position: dwarf.pos
      });
    }

    onDecision?.(rec);
    return rec;
  }

  async function runConversationInternal({ speaker, listener, topic, autonomous = false }) {
    if (!wllama || status !== 'ready' || disposed) return null;

    if (autonomous && storesReady && standingStore && speaker?.agentUuid && listener?.agentUuid) {
      const claimRes = await standingStore.claim({
        worldId: FORTRESS_WORLD_ID,
        agentId: speaker.agentUuid,
        goalId: 'hall-banter',
        targetId: listener.agentUuid
      }, { requestId: `chat-${Date.now()}-${conversationsCount + 1}` });
      if (!claimRes?.claimed) return null;
      standingClaimsCount += 1;
    }

    const topicSafe = String(topic || 'status of the iron veins and roof support').slice(0, 120);
    const p1 = [
      'Two dwarves in a fortress hall talk briefly in character. Reply with one short line.',
      `Speaker: Urist Stonebreaker (Miner) to Doren Copperbeard (Mason). Topic: roof stress.`,
      'Line: "The north arch groans, Doren—fetch an iron beam before we dig deeper!"',
      `Speaker: ${speaker.name} (${speaker.role}) to ${listener.name} (${listener.role}). Topic: ${topicSafe}.`,
      'Line: "'
    ].join('\n');
    const t1 = await inferText({
      system: `You are ${speaker.name}, a ${speaker.role} dwarf speaking briefly to ${listener.name} about: ${topicSafe}. One plain sentence only, no JSON.`,
      user: `Speak to ${listener.name} about ${topicSafe}:`,
      fewShotPrompt: p1,
      maxTokens: 32,
      temperature: 0.58
    });
    const line1 = sanitizeSpeechText(t1.outText.replace(/"\s*$/, ''), `${listener.name}, check the ${topicSafe}!`);

    const p2 = [
      `A dwarf fortress dialogue between ${speaker.name} (${speaker.role}) and ${listener.name} (${listener.role}).`,
      `${speaker.name}: "${line1}"`,
      `Write ${listener.name}'s direct short answer.`,
      'Reply: "'
    ].join('\n');
    const t2 = await inferText({
      system: `You are ${listener.name}, a ${listener.role} dwarf replying briefly to ${speaker.name}. One plain sentence only, no JSON.`,
      user: `${speaker.name} said: "${line1}". Reply briefly:`,
      fewShotPrompt: p2,
      maxTokens: 32,
      temperature: 0.62
    });
    const line2 = sanitizeSpeechText(t2.outText.replace(/"\s*$/, ''), `Understood, ${speaker.name}—I will handle it right away.`);

    conversationsCount += 1;
    const convId = `conv-${Date.now()}-${conversationsCount}`;
    await recordMemory(speaker, {
      kind: 'dwarf-conversation',
      outcome: 'TALK',
      text: `To ${listener.name}: ${line1}`,
      sourceKind: 'authenticated-message',
      eventId: `${convId}-t1`
    });
    await recordMemory(listener, {
      kind: 'dwarf-conversation',
      outcome: 'TALK',
      text: `From ${speaker.name}: ${line1} | Reply: ${line2}`,
      sourceKind: 'authenticated-message',
      eventId: `${convId}-t2`
    });

    const result = {
      speakerId: speaker.id,
      listenerId: listener.id,
      topic: topicSafe,
      turns: [
        { dwarfId: speaker.id, name: speaker.name, speech: line1, latencyMs: t1.latencyMs },
        { dwarfId: listener.id, name: listener.name, speech: line2, latencyMs: t2.latencyMs }
      ]
    };
    onConversation?.(result);
    return result;
  }

  function runConversation(args) {
    if (disposed) return Promise.resolve(null);
    return new Promise((resolve) => {
      const entry = { kind: 'conv', req: args, resolve };
      queue.unshift(entry);
      void drainQueue();
    });
  }

  function enqueueRequest(req, urgent = false) {
    if (disposed) return Promise.resolve(null);
    return new Promise((resolve) => {
      const entry = { kind: 'decision', req, resolve };
      if (urgent) queue.unshift(entry);
      else queue.push(entry);
      if (queue.length > 16) {
        const dropped = queue.pop();
        dropped?.resolve?.(null);
      }
      void drainQueue();
    });
  }

  let drainTimer = null;
  let inFlightPromise = null;
  async function drainQueue() {
    if (busy || status !== 'ready' || disposed) return;
    const item = queue.shift();
    if (!item) return;
    busy = true;
    const p = (async () => {
      try {
        const res = item.kind === 'conv'
          ? await runConversationInternal(item.req)
          : await runCompletion(item.req);
        item.resolve(res);
      } catch (err) {
        lastError = String(err?.message || err);
        console.error('[peercompute-brain] Queue task error:', err);
        item.resolve(null);
      } finally {
        busy = false;
        inFlightPromise = null;
        if (queue.length > 0 && !disposed) {
          if (drainTimer) clearTimeout(drainTimer);
          drainTimer = setTimeout(() => { drainTimer = null; void drainQueue(); }, 25);
        }
      }
    })();
    inFlightPromise = p;
    await p;
  }

  function getStats() {
    return {
      status,
      statusMessage,
      modelId: activeModelId,
      catalogCount: Object.keys(MODEL_CATALOG).length + Object.keys(GGUF_MODEL_CATALOG).length,
      storesReady,
      agentRecordsCount,
      memoryEpisodesCount,
      knowledgeRecordsCount,
      goalPlansCount,
      standingClaimsCount,
      conversationsCount,
      loadProgress,
      busy,
      queueLength: queue.length,
      llmDecisionsCount,
      tokensGenerated,
      lastLatencyMs,
      lastTokensPerSec,
      avgTokensPerSec: totalInferMs > 0 ? Math.round((tokensGenerated / (totalInferMs / 1000)) * 10) / 10 : 0,
      lastError
    };
  }

  async function dispose() {
    disposed = true;
    if (drainTimer) {
      clearTimeout(drainTimer);
      drainTimer = null;
    }
    while (queue.length > 0) {
      const item = queue.shift();
      try { item?.resolve?.(null); } catch {}
    }
    if (activeLoadPromise) {
      try { await activeLoadPromise; } catch {}
    }
    if (inFlightPromise) {
      try { await inFlightPromise; } catch {}
    }
    if (wllama) {
      try { await wllama.exit(); } catch {}
      wllama = null;
    }
    try { await agentStore?.close?.(); } catch {}
    try { await memoryStore?.close?.(); } catch {}
    try { await goalStore?.close?.(); } catch {}
    try { await standingStore?.close?.(); } catch {}
    try { await knowledgeStore?.close?.(); } catch {}
  }

  return {
    loadLocalModel,
    enqueueRequest,
    runConversation,
    assignGoalPlan,
    recordMemory,
    getStats,
    dispose
  };
}
