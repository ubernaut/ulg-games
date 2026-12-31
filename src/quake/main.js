// ULG-Quake Entry Point (`src/quake/main.js`)
//
// Ports `mrdoob/three-quake` to ULG2:
//   - Real Gate 1-2 PBR materials on every BSP wall, liquid, prop, and entity
//   - Destructible terrain carving live Quake BSP collision (`world.js` & `pmove.js`)
//   - Live ULG2 LawGraph WebGPU overlay (faceted MLS-MPM debris, solid-wall FVM blasts,
//     Gate 2 chemistry, Thunderbolt chain plasma arcs, and EM-spectrum visor)
//   - Interactive destructible ULG2 props (`C8H18` fuel drums, `Na` canisters, `C10H14O5` crates)
//   - Seamless Slipgate Test Chamber fallback when shareware `pak0.pak` is absent (e.g. GH Pages)

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Sys_Init, Sys_Printf, Sys_Error } from './engine/sys.js';
import { COM_InitArgv } from './engine/common.js';
import { Host_Init, Host_Frame } from './engine/host.js';
import { COM_FetchPak, COM_AddPack, COM_LoadPackFile, COM_PreloadMaps, COM_SetLooseFileBasePath } from './engine/pak.js';
import { Cbuf_AddText } from './engine/cmd.js';
import { cls, cl, CSHIFT_CONTENTS } from './engine/client.js';
import { sv } from './engine/server.js';
import { PR_GetString } from './engine/progs.js';
import { scene, camera } from './engine/gl_rmain.js';
import { r_origin, vpn, vup } from './engine/render.js';
import { renderer } from './engine/vid.js';
import { Draw_CachePicFromPNG } from './engine/gl_draw.js';
import { mountTouchControls } from '../shared/touchControls.js';
import {
  createQuakeDestructionManager,
  setActiveQuakeDestruction,
  setQuakeVfxCallbacks
} from './ulgQuakeDestruction.js';
import {
  QUAKE_OCC_CELL_M,
  QUAKE_OCC_DIMS,
  createQuakeUlgOverlay
} from './ulgQuakeOverlay.js';
import { createQuakePropsManager } from './ulgQuakeProps.js';
import { createQuakeDecalManager } from './ulgQuakeDecals.js';
import { createQuakeVfxManager } from './ulgQuakeVfx.js';
import { createFallbackSlipgateArena } from './ulgQuakeFallbackArena.js';
import { createUlgWebXrManager } from '../shared/ulgWebXr.js';
import { XR_Init, isXRActive, setSbsStereoActive, setSbsIpdM, setVirtualXrMove } from './engine/webxr.js';
import { Key_Event, K_SPACE } from './engine/keys.js';
import { YAW } from './engine/quakedef.js';

const parms = {
  basedir: '.',
  argc: 0,
  argv: []
};

const VISOR_ORDER = ['vis', 'ir', 'uv', 'xray', 'radio'];
const VISOR_CSS = {
  vis: 'none',
  ir: 'grayscale(1) contrast(1.48) brightness(0.62) sepia(0.55) hue-rotate(192deg) saturate(2.6)',
  uv: 'contrast(1.35) saturate(1.9) hue-rotate(175deg) brightness(0.95)',
  xray: 'grayscale(1) contrast(1.65) invert(0.85) brightness(0.9)',
  radio: 'sepia(0.8) hue-rotate(155deg) saturate(2.1) contrast(1.25)'
};
const VISOR_BAND = {
  ir: 'FLIR LWIR · 8–14 μm',
  uv: 'ULTRAVIOLET · 100–380 nm',
  xray: 'X-RAY · 0.01–10 nm',
  radio: 'RADIO · 1 mm–100 m'
};

function installPbrLighting(targetScene, targetRenderer) {
  if (!targetScene || !targetRenderer) return;
  targetScene.background = new THREE.Color(0x161210);
  try {
    const pmrem = new THREE.PMREMGenerator(targetRenderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.08).texture;
    targetScene.environment = envTex;
    targetScene.environmentIntensity = 0.58;
    pmrem.dispose();
  } catch (err) {
    console.warn('[ulg-quake] PMREM env setup skipped:', err?.message || err);
  }
  const hemi = new THREE.HemisphereLight(0xd4e2f7, 0x3b312a, 0.44);
  hemi.name = 'ulg_quake_hemi';
  targetScene.add(hemi);

  const dir = new THREE.DirectionalLight(0xfff1dc, 0.58);
  dir.position.set(1, 0.5, 1.5);
  dir.name = 'ulg_quake_sun';
  targetScene.add(dir);
}

async function main() {
  const loadingProgress = document.getElementById('loading-progress');
  const loadingOverlay = document.getElementById('loading');
  const loadingLabel = document.getElementById('loading-label');
  const matReadout = document.getElementById('mat-readout');
  const physReadout = document.getElementById('phys-readout');
  const mapSelect = document.getElementById('map-select');
  const visorBtn = document.getElementById('btn-visor');

  const setProgress = (value) => {
    if (loadingProgress) loadingProgress.style.width = `${Math.round(value * 100)}%`;
  };

  const state = {
    ready: false,
    webgpuReady: false,
    fallbackMode: false,
    mapName: 'e1m1',
    visorPreset: 'vis',
    uncapturedErrors: [],
    destructionStats: null,
    physicsTelemetry: null,
    propsStats: null,
    crosshairMaterial: null,
    fvmKnockbackEvents: 0,
    monsterShockEvents: 0,
    flashlightOn: false,
    fps: 0,
    frames: 0,
    webxr: null,
    triggerTestBlast: null,
    triggerLightningArc: null,
    spawnProps: null,
    setVisor: null,
    toggleFlashlight: null,
    switchMap: null,
    giveArsenal: null,
    resetTerrain: null
  };
  window.__ULG_QUAKE__ = state;
  const hudEl = document.getElementById('ulg-hud');
  const scanBarEl = document.getElementById('mat-scanner');
  if (hudEl) hudEl.style.visibility = 'hidden';
  if (scanBarEl) scanBarEl.style.visibility = 'hidden';
  const revealHud = () => {
    if (loadingOverlay && loadingOverlay.parentNode) loadingOverlay.remove();
    if (hudEl) hudEl.style.visibility = 'visible';
    if (scanBarEl) scanBarEl.style.visibility = 'visible';
  };
  const loadingFallbackTimer = setTimeout(() => {
    if (loadingOverlay && loadingOverlay.parentNode) revealHud();
  }, 8000);
  let activeCleanupRefs = { xrManager: null, overlay: null, arena: null, propsManager: null, decalsManager: null, vfxManager: null };
  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    clearTimeout(loadingFallbackTimer);
    try { activeCleanupRefs.xrManager?.dispose?.(); } catch {}
    try { activeCleanupRefs.arena?.dispose?.(); } catch {}
    try { activeCleanupRefs.vfxManager?.dispose?.(); } catch {}
    try { activeCleanupRefs.decalsManager?.dispose?.(); } catch {}
    try { activeCleanupRefs.propsManager?.dispose?.(); } catch {}
    try { activeCleanupRefs.overlay?.dispose?.(); } catch {}
  };
  window.addEventListener('pagehide', cleanup);
  window.addEventListener('beforeunload', cleanup);

  try {
    const destruction = createQuakeDestructionManager({
      worldOriginOffsetQ: [0, 0, 0],
      occGridDims: QUAKE_OCC_DIMS,
      occCellSizeM: QUAKE_OCC_CELL_M,
      domainMinY: -2.0
    });
    setActiveQuakeDestruction(destruction);

    const urlParams = new URLSearchParams(window.location.search);
    const forceFallback = urlParams.get('fallback') === '1';

    // Load local shareware pak0.pak, or auto-fetch upstream shareware pak0.pak (CORS * + CacheStorage)
    // so GitHub Pages delivers the REAL Quake 1 Shareware engine without committing .pak files!
    let pak0 = null;
    const REMOTE_PAK_URL = 'https://mrdoob.github.io/three-quake/pak0.pak';
    if (!forceFallback) {
      try {
        Sys_Init();
        COM_InitArgv(parms.argv);
        COM_SetLooseFileBasePath('./quake-assets/');
        Sys_Printf('Loading ./quake-assets/pak0.pak...\n');
        pak0 = await COM_FetchPak('./quake-assets/pak0.pak', './quake-assets/pak0.pak', setProgress);
      } catch {
        pak0 = null;
      }
      if (!pak0) {
        try {
          if (loadingLabel) loadingLabel.textContent = 'Fetching Quake Shareware pak0.pak (cached locally)...';
          let buf = null;
          if (typeof caches !== 'undefined') {
            const cache = await caches.open('ulg-quake-assets-v1');
            const cached = await cache.match(REMOTE_PAK_URL);
            if (cached) {
              buf = await cached.arrayBuffer();
              setProgress(1);
            } else {
              const resp = await fetch(REMOTE_PAK_URL);
              if (resp.ok) {
                const clone = resp.clone();
                buf = await resp.arrayBuffer();
                void cache.put(REMOTE_PAK_URL, clone).catch(() => {});
                setProgress(1);
              }
            }
          }
          if (buf) {
            pak0 = COM_LoadPackFile('pak0.pak', buf);
          } else {
            pak0 = await COM_FetchPak(REMOTE_PAK_URL, 'pak0.pak', setProgress);
          }
        } catch (err) {
          console.warn('[ulg-quake] Remote shareware pak0.pak unavailable, falling back:', err?.message || err);
          pak0 = null;
        }
      }
    }

    // Attach ULG2 live WebGPU multiphysics overlay before branching into full Quake or fallback arena
    let overlay = null;
    try {
      overlay = await createQuakeUlgOverlay({ destructionManager: destruction });
      state.webgpuReady = true;
    } catch (err) {
      console.error('[ulg-quake] ULG2 WebGPU overlay init failed:', err);
      state.uncapturedErrors.push(`WebGPU init: ${err?.message || err}`);
    }

    let propsManager = null;
    let activeWebGlCanvas = null;

    const emScaleEl = document.getElementById('em-scale');
    const emBandEl = document.getElementById('em-band');
    const setVisor = (presetKey) => {
      const k = VISOR_ORDER.includes(presetKey) ? presetKey : 'vis';
      state.visorPreset = k;
      overlay?.setEmSensorPreset?.(k);
      if (visorBtn) visorBtn.textContent = `Visor: ${k.toUpperCase()}`;
      if (activeWebGlCanvas) {
        activeWebGlCanvas.style.filter = VISOR_CSS[k] || 'none';
      }
      if (emScaleEl) {
        emScaleEl.classList.toggle('hidden', k === 'vis');
        if (emBandEl && VISOR_BAND[k]) emBandEl.textContent = VISOR_BAND[k];
      }
      return k;
    };
    const cycleVisor = () => {
      const idx = (VISOR_ORDER.indexOf(state.visorPreset) + 1) % VISOR_ORDER.length;
      return setVisor(VISOR_ORDER[idx]);
    };
    state.setVisor = setVisor;

    const isFormEl = (el) => el && ['SELECT', 'INPUT', 'TEXTAREA'].includes(el.tagName);
    document.querySelectorAll('.hud-btn').forEach((btn) => {
      btn.addEventListener('click', () => btn.blur());
    });
    window.addEventListener('keydown', (e) => {
      if (isFormEl(e.target) || isFormEl(document.activeElement)) return;
      if (e.code === 'KeyV') cycleVisor();
    });
    visorBtn?.addEventListener('click', cycleVisor);
    document.getElementById('hud-toggle')?.addEventListener('click', () => {
      document.getElementById('hud-body')?.classList.toggle('collapsed');
    });

    const scanEl = document.getElementById('mat-scanner');
    const scanLabel = document.getElementById('scan-label');
    const scanFill = document.getElementById('scan-fill');
    const vignetteEl = document.getElementById('blast-vignette');
    const fluidTintEl = document.getElementById('fluid-tint');
    const flashBtn = document.getElementById('btn-flash');
    let flashlightSpot = null;
    let vignetteAlpha = 0;
    let submergedFluidLabel = null;

    const attachFlashlight = (targetScene) => {
      if (!targetScene) return;
      flashlightSpot = new THREE.SpotLight(0xfff1d6, state.flashlightOn ? 38 : 0, 620, 0.44, 0.45, 0.55);
      flashlightSpot.name = 'ulg_quake_flashlight';
      targetScene.add(flashlightSpot);
      targetScene.add(flashlightSpot.target);
    };
    const toggleFlashlight = () => {
      state.flashlightOn = !state.flashlightOn;
      if (flashlightSpot) flashlightSpot.intensity = state.flashlightOn ? 38 : 0;
      if (flashBtn) flashBtn.textContent = `Light (F): ${state.flashlightOn ? 'ON' : 'OFF'}`;
      return state.flashlightOn;
    };
    state.toggleFlashlight = toggleFlashlight;
    flashBtn?.addEventListener('click', toggleFlashlight);
    window.addEventListener('keydown', (e) => {
      if (isFormEl(e.target) || isFormEl(document.activeElement)) return;
      if (e.code === 'KeyF') toggleFlashlight();
    });

    const updateHudReadout = (inLevel, originQ, dirQ) => {
      const worldHit = inLevel ? destruction.inspectRay(originQ, dirQ, 1400) : null;
      const propHit = inLevel ? propsManager?.inspectPropsRay?.(originQ, dirQ, 1400) : null;
      const hit = propHit && (!worldHit || propHit.distM <= worldHit.distM) ? propHit : worldHit;
      const dStats = destruction.getStats();
      const pTel = overlay?.getTelemetry?.() || null;
      const prStats = propsManager?.getStats?.() || null;

      state.crosshairMaterial = hit;
      state.destructionStats = dStats;
      state.physicsTelemetry = pTel;
      state.propsStats = prStats;
      if (overlay?.gpu) {
        state.uncapturedErrors = overlay.gpu.uncapturedErrors;
      }

      if (scanLabel && scanFill && scanEl) {
        if (submergedFluidLabel) {
          scanLabel.textContent = submergedFluidLabel;
          scanFill.style.width = '100%';
          scanEl.classList.toggle('hot', submergedFluidLabel.startsWith('FeMgSiO4'));
        } else if (hit) {
          scanLabel.textContent = `${hit.matKey} · ${hit.rho0.toFixed(0)} kg/m³ · ${hit.tempK.toFixed(0)} K · ${hit.integrityPct}%`;
          scanFill.style.width = `${hit.integrityPct}%`;
          scanEl.classList.toggle('hot', hit.tempK > hit.tMelt * 0.65);
        } else {
          scanLabel.textContent = 'Scanning surface...';
          scanFill.style.width = '100%';
          scanEl.classList.remove('hot');
        }
      }

      if (matReadout) {
        matReadout.textContent = hit
          ? `${hit.matKey} (${hit.texName})\nρ=${hit.rho0.toFixed(0)} kg/m³ · σy=${(hit.yieldSigma / 1e6).toFixed(0)} MPa\nTm=${hit.tMelt.toFixed(0)} K · T=${hit.tempK.toFixed(0)} K · Intact ${hit.integrityPct}%`
          : (inLevel ? 'No solid surface in range' : 'Loading map...');
      }
      if (physReadout) {
        const mpmAct = pTel?.mpm?.activeCount || pTel?.activeEstimate || 0;
        const mpmMolten = pTel?.mpm?.moltenCount || 0;
        const fvmT = pTel?.fvm?.peakTempK || pTel?.fvm?.maxTempK || 293;
        const fvmP = (pTel?.fvm?.peakPressurePa || pTel?.fvm?.maxPressurePa || 101325) / 1000;
        const detonated = prStats?.detonatedProps || 0;
        physReadout.textContent =
          `MPM: ${mpmAct} pts (${mpmMolten} molten)\n` +
          `Carved: ${dStats.carvedCellCount} cells · ${dStats.carvedTriCount} tris\n` +
          `Arcs: ${dStats.lightningArcCount} · Props: ${detonated} blown\n` +
          `FVM Peak: ${fvmT.toFixed(0)} K · ${fvmP.toFixed(0)} kPa\n` +
          `FPS: ${state.fps} · GPU: ${state.webgpuReady ? 'LIVE' : 'OFF'}`;
      }
    };

    const xrSlot = document.getElementById('xr-btn-slot');
    const wireXrManager = async (targetRenderer) => {
      const syncStereoUi = (m) => {
        const hmdActive = m === 'immersive-vr' || isXRActive();
        const sbsOn = m === 'stereo-preview' && !hmdActive;
        setSbsStereoActive(sbsOn);
        document.body.classList.toggle('quake-stereo', sbsOn);
        if (overlay?.overlayCanvas) {
          overlay.overlayCanvas.style.display = hmdActive ? 'none' : 'block';
        }
      };
      const mgr = createUlgWebXrManager({
        mode: 'three-webgl',
        renderer: targetRenderer,
        onSessionChange: () => syncStereoUi(mgr.getMode())
      });
      setSbsIpdM(mgr.ipdM);
      await mgr.probeSupport();
      syncStereoUi(mgr.getMode());
      if (xrSlot) mgr.mountVrButton(xrSlot);
      state.webxr = {
        getMode: () => mgr.getMode(),
        isStereoActive: () => mgr.isStereoActive(),
        setStereoPreview: (v) => {
          const m = mgr.setStereoPreview(v);
          syncStereoUi(m);
          return m;
        },
        toggleVr: () => mgr.toggleVr(),
        injectVirtualInput: (p) => mgr.injectVirtualInput(p),
        getSupport: () => mgr.getSupport()
      };
      return mgr;
    };

    if (!pak0) {
      // Standalone Gothic-Industrial Slipgate fallback arena (used on GH Pages or ?fallback=1)
      state.fallbackMode = true;
      state.mapName = 'slipgate-arena';
      propsManager = createQuakePropsManager({ scene: null, destructionManager: destruction });
      let decalsManager = null;
      let vfxManager = null;
      let xrManager = null;
      let hudRevealed = false;
      destruction.setCallbacks({
        onCarved(occGrid) { overlay?.physics?.uploadSolidOccupancy(occGrid); },
        onSpawnDebris({ matKey, positions, velocities, tempK, radiusM }) {
          overlay?.physics?.spawnMpmCluster({ positions, velocities, matKeyOrId: matKey, tempK, radiusM: radiusM ?? 0.048, damageInit: 0.65 });
        },
        onBlastFluid(payload) {
          overlay?.physics?.injectBlastAndThermal({ ...payload, impulseScale: 0.00025 });
        },
        onImpact({ posQ, normalQ, isRicochet, radiusQ, peakPressurePa, heatDeltaK, weaponKind, liquidReaction }) {
          propsManager?.damagePropsAt(posQ, radiusQ, peakPressurePa, heatDeltaK, weaponKind);
          if (liquidReaction === 'steam') {
            for (let i = 0; i < 4; i += 1) vfxManager?.spawnSmokePuff(posQ, 44, 0xdbeafe, 0.56, 42);
          } else if (liquidReaction === 'caustic') {
            for (let i = 0; i < 3; i += 1) vfxManager?.spawnSmokePuff(posQ, 38, 0x4ade80, 0.52, 34);
          }
          if (weaponKind === 'explosion' || weaponKind === 'lightning') {
            vfxManager?.spawnExplosionVfx(posQ, radiusQ, weaponKind);
            vfxManager?.spawnMuzzleFlash(posQ, weaponKind === 'lightning' ? 0x67e8f9 : 0xff9a44, 34);
          } else if (isRicochet) {
            vfxManager?.spawnRicochetSparks(posQ, normalQ || [0, 0, 1], 0xffd27a, 8);
          } else {
            vfxManager?.spawnSparkBurst(posQ, normalQ || [0, 0, 1], 0xffcc66, 4);
          }
        },
        onDecal(payload) {
          decalsManager?.addDecal(payload);
        }
      });

      let fpsAccum = 0, fpsCount = 0, lastHud = 0;
      const arena = createFallbackSlipgateArena({
        destructionManager: destruction,
        propsManager,
        overlay,
        getXrManager: () => xrManager,
        onVisorCycle: cycleVisor,
        onPakLoaded: async (filename, buf) => {
          // Cache user-dropped pak0.pak in memory & reload straight into full Quake!
          if (typeof caches !== 'undefined') {
            try {
              const cache = await caches.open('ulg-quake-assets-v1');
              await cache.put('https://mrdoob.github.io/three-quake/pak0.pak', new Response(buf, { headers: { 'content-type': 'application/octet-stream' } }));
            } catch {}
          }
          window.location.search = '?map=e1m1';
        },
        onHudUpdate: ({ dt, originQ, fwd }) => {
          if (!hudRevealed) {
            hudRevealed = true;
            revealHud();
          }
          decalsManager?.update(dt);
          vfxManager?.update(dt);
          if (flashlightSpot) {
            flashlightSpot.position.set(originQ[0], originQ[1], originQ[2]);
            flashlightSpot.target.position.set(originQ[0] + fwd[0] * 120, originQ[1] + fwd[1] * 120, originQ[2] + fwd[2] * 120);
          }
          state.frames += 1;
          fpsAccum += dt;
          fpsCount += 1;
          const now = performance.now() / 1000;
          if (now - lastHud >= 0.15) {
            lastHud = now;
            if (fpsAccum > 0) { state.fps = Math.round(fpsCount / fpsAccum); fpsAccum = 0; fpsCount = 0; }
            updateHudReadout(true, originQ, fwd);
          }
        }
      });
      decalsManager = createQuakeDecalManager(arena.scene);
      vfxManager = createQuakeVfxManager(arena.scene);
      arena.attachManagers?.({ decalsManager, vfxManager, propsManager });
      attachFlashlight(arena.scene);
      activeWebGlCanvas = arena.renderer.domElement;
      xrManager = await wireXrManager(arena.renderer);
      activeCleanupRefs = { xrManager, overlay, arena, propsManager, decalsManager, vfxManager };
      const fireFallbackBlast = () => arena.fireBlast({ bypassCooldown: true });
      state.triggerTestBlast = fireFallbackBlast;
      state.triggerLightningArc = arena.fireLightning;
      state.spawnProps = () => propsManager.spawnShowcasePropsAround(arena.originQ, arena.getForward());
      state.giveArsenal = () => arena.setWeapon?.(2);
      state.resetTerrain = () => {
        destruction.restoreTerrain();
        overlay?.physics?.clearParticles?.();
        arena.resetArena?.();
      };
      state.ready = true;

      document.getElementById('btn-blast')?.addEventListener('click', fireFallbackBlast);
      document.getElementById('btn-lightning')?.addEventListener('click', state.triggerLightningArc);
      document.getElementById('btn-props')?.addEventListener('click', state.spawnProps);
      document.getElementById('btn-reset')?.addEventListener('click', state.resetTerrain);
      document.getElementById('btn-recenter')?.addEventListener('click', () => overlay?.recenterPhysicsWindow(arena.originQ));

      mountTouchControls({
        mode: 'fps',
        onMove: arena.setTouchMove,
        onLook: arena.applyTouchLook,
        actions: [
          { label: 'Blast', onPress: fireFallbackBlast },
          { label: 'Zap', onPress: arena.fireLightning },
          { label: 'Visor', onPress: cycleVisor }
        ]
      });
      return;
    }

    // Full mrdoob/three-quake engine path
    COM_AddPack(pak0);
    if (typeof COM_PreloadMaps === 'function') {
      try {
        await COM_PreloadMaps(['spinev2', 'rapture1'], './quake-assets/maps/');
      } catch (err) {
        console.warn('[ulg-quake] Optional DM map preload skipped:', err?.message || err);
      }
    }

    if (loadingLabel) loadingLabel.textContent = 'Starting Quake engine & WebGPU multiphysics...';
    await Host_Init(parms);
    installPbrLighting(scene, renderer);
    attachFlashlight(scene);
    XR_Init(scene);
    activeWebGlCanvas = renderer?.domElement || null;

    propsManager = createQuakePropsManager({ scene, destructionManager: destruction });
    const decalsManager = createQuakeDecalManager(scene);
    const vfxManager = createQuakeVfxManager(scene);
    const xrManager = await wireXrManager(renderer);
    activeCleanupRefs = { xrManager, overlay, arena: null, propsManager, decalsManager, vfxManager };
    let detonatedExploboxes = new WeakSet();
    let prevSvName = '';
    let prevSvTime = -1;
    let lastXrFire = false;
    let lastXrAlt = false;
    let lastXrVisor = false;
    let lastXrJump = false;

    setQuakeVfxCallbacks({
      onRocketTrail(posQ, kind) {
        vfxManager.spawnSmokePuff(posQ, kind === 0 ? 30 : 20, kind === 0 ? 0xa8a29e : 0x78716c, kind === 0 ? 0.44 : 0.32, 18);
        if (kind === 0 && overlay?.physics) {
          overlay.physics.injectBlastAndThermal({
            posM: destruction.quakeToUlgPos(posQ),
            radiusM: 1.2,
            energyJ: 1.8e4,
            peakPressurePa: 1.4e5,
            heatJ: 4.5e5,
            impulseScale: 0.00005
          });
        }
      },
      onMuzzleFlash(posQ, colorHex) {
        vfxManager.spawnMuzzleFlash(posQ, colorHex, 32);
      }
    });
    destruction.setCallbacks({
      onCarved(occGrid) { overlay?.physics?.uploadSolidOccupancy(occGrid); },
      onSpawnDebris({ matKey, positions, velocities, tempK, radiusM }) {
        overlay?.physics?.spawnMpmCluster({
          positions,
          velocities,
          matKeyOrId: matKey,
          tempK,
          radiusM: radiusM ?? 0.048,
          massScale: 1.0,
          damageInit: 0.65
        });
      },
      onBlastFluid(payload) {
        overlay?.physics?.injectBlastAndThermal({ ...payload, impulseScale: 0.00025 });
      },
      onImpact({ posQ, normalQ, isRicochet, radiusQ, peakPressurePa, heatDeltaK, weaponKind, liquidReaction }) {
        propsManager?.damagePropsAt(posQ, radiusQ, peakPressurePa, heatDeltaK, weaponKind);
        if (weaponKind === 'explosion' && Array.isArray(sv?.edicts)) {
          for (let i = 2; i < sv.edicts.length; i += 1) {
            const e = sv.edicts[i];
            if (!e || !e?.v?.origin || e.free) continue;
            if (detonatedExploboxes.has(e)) continue;
            if (typeof e.v.health === 'number' && e.v.health <= 0) continue;
            const clsName = String(PR_GetString?.(e.v.classname) || '');
            if (!clsName.includes('explobox')) continue;
            const dx = e.v.origin[0] - posQ[0];
            const dy = e.v.origin[1] - posQ[1];
            const dz = e.v.origin[2] - posQ[2];
            if (Math.hypot(dx, dy, dz) <= 96) {
              detonatedExploboxes.add(e);
              const bPos = [e.v.origin[0], e.v.origin[1], e.v.origin[2] + 16];
              destruction.recordPropExplosion();
              overlay?.physics?.injectBlastAndThermal({
                posM: destruction.quakeToUlgPos(bPos),
                radiusM: 2.8,
                energyJ: 7.5e5,
                peakPressurePa: 2.6e6,
                heatJ: 7.2e6,
                impulseScale: 0.00028
              });
              const uB = destruction.quakeToUlgPos(bPos);
              overlay?.physics?.spawnMpmCluster({
                positions: Array.from({ length: 14 }, () => [uB[0] + (Math.random() - 0.5) * 0.4, uB[1] + Math.random() * 0.4, uB[2] + (Math.random() - 0.5) * 0.4]),
                velocities: Array.from({ length: 14 }, () => [(Math.random() - 0.5) * 11, 4 + Math.random() * 8, (Math.random() - 0.5) * 11]),
                matKeyOrId: 'Fe',
                tempK: 1950,
                radiusM: 0.032,
                damageInit: 0.7
              });
              vfxManager.spawnExplosionVfx(bPos, 112, 'explosion');
              vfxManager.spawnMuzzleFlash(bPos, 0xff9a44, 42);
            }
          }
        }
        if (liquidReaction === 'steam') {
          for (let i = 0; i < 4; i += 1) vfxManager.spawnSmokePuff(posQ, 44, 0xdbeafe, 0.56, 42);
        } else if (liquidReaction === 'caustic') {
          for (let i = 0; i < 3; i += 1) vfxManager.spawnSmokePuff(posQ, 38, 0x4ade80, 0.52, 34);
        }
        if (weaponKind === 'explosion' || weaponKind === 'lightning') {
          vfxManager.spawnExplosionVfx(posQ, radiusQ, weaponKind);
          vfxManager.spawnMuzzleFlash(posQ, weaponKind === 'lightning' ? 0x67e8f9 : 0xffaa44, 38);
        } else if (isRicochet) {
          vfxManager.spawnRicochetSparks(posQ, normalQ || [0, 0, 1], 0xffd27a, 8);
        } else {
          vfxManager.spawnSparkBurst(posQ, normalQ || [0, 0, 1], 0xffcc66, 4);
        }
      },
      onDecal(payload) {
        decalsManager?.addDecal(payload);
      }
    });

    try {
      await Draw_CachePicFromPNG('gfx/mainmenu_ext.lmp', './quake-assets/mainmenu.png');
    } catch {
      // Optional menu graphic
    }

    const requestedMap = urlParams.get('map') || 'e1m1';
    state.mapName = requestedMap;
    if (mapSelect && [...mapSelect.options].some((o) => o.value === requestedMap)) {
      mapSelect.value = requestedMap;
    }
    Cbuf_AddText(`map ${requestedMap}\n`);

    const pickTargetHit = (maxDistQ = 520) => {
      const worldHit = destruction.inspectRay(r_origin, vpn, maxDistQ);
      const propHit = propsManager.inspectPropsRay(r_origin, vpn, maxDistQ);
      return propHit && (!worldHit || propHit.distM <= worldHit.distM) ? propHit : worldHit;
    };

    const triggerTestBlast = () => {
      const hit = pickTargetHit(520);
      const posQ = hit
        ? hit.hitPosQ
        : [r_origin[0] + vpn[0] * 140, r_origin[1] + vpn[1] * 140, r_origin[2] + vpn[2] * 140];
      vfxManager.spawnMuzzleFlash([r_origin[0] + vpn[0] * 26, r_origin[1] + vpn[1] * 26, r_origin[2] + vpn[2] * 26], 0xffaa44, 34);
      return {
        posQ,
        ...destruction.applyImpact({
          posQ,
          radiusQ: 96,
          blastEnergyJ: 6.2e5,
          heatJ: 4.8e6,
          peakPressurePa: 2.2e6,
          forceCarve: true,
          weaponKind: 'explosion',
          viewerPosQ: r_origin
        })
      };
    };

    const triggerLightningArc = () => {
      const hit = pickTargetHit(520);
      const posQ = hit
        ? hit.hitPosQ
        : [r_origin[0] + vpn[0] * 150, r_origin[1] + vpn[1] * 150, r_origin[2] + vpn[2] * 150];
      vfxManager.spawnMuzzleFlash([r_origin[0] + vpn[0] * 26, r_origin[1] + vpn[1] * 26, r_origin[2] + vpn[2] * 26], 0x67e8f9, 32);
      return {
        posQ,
        ...destruction.applyImpact({
          posQ,
          radiusQ: 64,
          blastEnergyJ: 2.0e5,
          heatJ: 2.8e6,
          peakPressurePa: 1.0e6,
          weaponKind: 'lightning',
          viewerPosQ: r_origin
        })
      };
    };

    const spawnProps = () => propsManager.spawnShowcasePropsAround(r_origin, vpn);
    const giveArsenal = () => Cbuf_AddText('impulse 9\n');
    const resetTerrain = () => {
      detonatedExploboxes = new WeakSet();
      destruction.restoreTerrain();
      decalsManager.clear();
      vfxManager.clear();
      overlay?.physics?.clearParticles?.();
      propsManager.clearProps({ resetStats: true });
      spawnProps();
    };

    state.triggerTestBlast = triggerTestBlast;
    state.triggerLightningArc = triggerLightningArc;
    state.spawnProps = spawnProps;
    state.giveArsenal = giveArsenal;
    state.resetTerrain = resetTerrain;

    const switchMap = (m) => {
      state.mapName = m;
      centeredForMap = false;
      detonatedExploboxes = new WeakSet();
      propsManager.clearProps({ resetStats: true });
      decalsManager.clear();
      vfxManager.clear();
      if (mapSelect && [...mapSelect.options].some((o) => o.value === m)) mapSelect.value = m;
      Cbuf_AddText(`map ${m}\n`);
      return m;
    };
    state.switchMap = switchMap;
    mapSelect?.addEventListener('change', (ev) => switchMap(ev.target.value));
    document.getElementById('btn-arsenal')?.addEventListener('click', giveArsenal);
    document.getElementById('btn-blast')?.addEventListener('click', triggerTestBlast);
    document.getElementById('btn-lightning')?.addEventListener('click', triggerLightningArc);
    document.getElementById('btn-props')?.addEventListener('click', spawnProps);
    document.getElementById('btn-reset')?.addEventListener('click', resetTerrain);
    document.getElementById('btn-recenter')?.addEventListener('click', () => {
      overlay?.recenterPhysicsWindow(r_origin);
    });

    mountTouchControls({
      mode: 'orbit',
      actions: [
        { label: 'Blast', onPress: triggerTestBlast },
        { label: 'Zap', onPress: triggerLightningArc },
        { label: 'Guns', onPress: giveArsenal },
        { label: 'Visor', onPress: cycleVisor }
      ]
    });

    const isCoarseDevice = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches || navigator.maxTouchPoints > 1);
    if (!isCoarseDevice) {
      const hint = document.createElement('div');
      hint.id = 'quake-lock-hint';
      hint.style.cssText = 'position:fixed;left:50%;bottom:21%;transform:translateX(-50%);z-index:24;padding:5px 12px;border-radius:999px;background:rgba(11,15,24,0.78);border:1px solid rgba(251,146,60,0.45);color:#f1f5f9;font:600 11px/1.2 ui-sans-serif,system-ui,sans-serif;pointer-events:none;transition:opacity 0.15s ease;';
      hint.textContent = 'Click to play · WASD · Mouse · Space Jump · Wheel/1-8 Guns · V Visor · Esc Unlock';
      document.body.appendChild(hint);
      document.addEventListener('pointerlockchange', () => {
        hint.style.opacity = document.pointerLockElement ? '0' : '1';
      });
    }

    window.Cbuf_AddText = Cbuf_AddText;
    window.cls = cls;
    window.cl = cl;
    window.sv = sv;
    window.scene = scene;
    Object.defineProperty(window, 'camera', { get: () => camera });
    Object.defineProperty(window, 'renderer', { get: () => renderer });

    let oldtime = performance.now() / 1000;
    let fpsAccum = 0;
    let fpsCount = 0;
    let lastHudUpdate = 0;
    let centeredForMap = false;
    let lastKnockbackAt = 0;

    renderer.setAnimationLoop((timestamp) => {
      const newtime = timestamp / 1000;
      const dt = Math.min(0.05, Math.max(0.001, newtime - oldtime));
      oldtime = newtime;

      Host_Frame(dt);
      decalsManager.update(dt);
      vfxManager.update(dt);
      if (flashlightSpot) {
        flashlightSpot.position.set(r_origin[0], r_origin[1], r_origin[2]);
        flashlightSpot.target.position.set(r_origin[0] + vpn[0] * 140, r_origin[1] + vpn[1] * 140, r_origin[2] + vpn[2] * 140);
      }
      if (vignetteAlpha > 0 && vignetteEl) {
        vignetteAlpha = Math.max(0, vignetteAlpha - dt * 1.8);
        vignetteEl.style.opacity = String(vignetteAlpha.toFixed(2));
      }
      // Subtle Beer-Lambert tint when submerged in Quake water / slime / lava
      if (fluidTintEl && cl?.cshifts?.[CSHIFT_CONTENTS]) {
        const cs = cl.cshifts[CSHIFT_CONTENTS];
        const pct = Number(cs.percent) || 0;
        if (pct > 15 && Array.isArray(cs.destcolor)) {
          const [cr, cg, cb] = cs.destcolor;
          fluidTintEl.style.backgroundColor = `rgba(${cr}, ${cg}, ${cb}, 0.24)`;
          fluidTintEl.style.opacity = String(Math.min(0.85, pct / 130).toFixed(2));
          if (cr > cg + 40) submergedFluidLabel = 'FeMgSiO4 (magma) · 1550 K · SUBMERGED';
          else if (cg > cr + 25 && cg > cb + 20) submergedFluidLabel = 'Na (caustic slime) · 310 K · SUBMERGED';
          else submergedFluidLabel = 'H2O (water) · 288 K · SUBMERGED';
        } else {
          fluidTintEl.style.opacity = '0';
          submergedFluidLabel = null;
        }
      }

      const inLevel = Boolean(cl && cl.worldmodel && sv && sv.active);
      if (inLevel) {
        const curSvName = String(sv.name || '');
        const curSvTime = Number(sv.time) || 0;
        if (curSvName !== prevSvName || curSvTime < prevSvTime) {
          detonatedExploboxes = new WeakSet();
          prevSvName = curSvName;
        }
        prevSvTime = curSvTime;

        const xrIn = xrManager.pollInput(dt);
        if (xrIn.snapTurnRad !== 0 && cl?.viewangles) {
          cl.viewangles[YAW] += (xrIn.snapTurnRad * 180) / Math.PI;
        }
        if (xrIn.jump !== lastXrJump) {
          Key_Event(K_SPACE, xrIn.jump);
          lastXrJump = xrIn.jump;
        }
        if (xrManager.getMode() === 'stereo-preview' && !isXRActive() && (xrIn.moveX !== 0 || xrIn.moveY !== 0)) {
          setVirtualXrMove(xrIn.moveX, xrIn.moveY);
        } else {
          setVirtualXrMove(0, 0);
        }
        if (xrIn.fire && !lastXrFire) triggerTestBlast();
        if (xrIn.altFire && !lastXrAlt) triggerLightningArc();
        if (xrIn.buttonB && !lastXrVisor) cycleVisor();
        lastXrFire = xrIn.fire;
        lastXrAlt = xrIn.altFire;
        lastXrVisor = xrIn.buttonB;
      } else {
        setVirtualXrMove(0, 0);
        if (lastXrJump) Key_Event(K_SPACE, false);
        lastXrFire = false;
        lastXrAlt = false;
        lastXrVisor = false;
        lastXrJump = false;
      }

      if (inLevel && !centeredForMap && state.frames >= 4 && destruction.getStats().registeredSurfaces > 0) {
        centeredForMap = true;
        overlay?.recenterPhysicsWindow(r_origin);
        clearTimeout(loadingFallbackTimer);
        revealHud();
        state.ready = true;
      } else if (inLevel && centeredForMap && overlay) {
        const off = destruction.originOffsetQ;
        if (Math.hypot(r_origin[0] - off[0], r_origin[1] - off[1]) > 525) {
          overlay.recenterPhysicsWindow(r_origin);
        }
      }

      const hmdActive = xrManager.getMode() === 'immersive-vr' || isXRActive();
      if (overlay && inLevel && !hmdActive) {
        // Build entity probes (player + live sv.edicts monsters + props) for live FVM shockwave feedback
        const probesQ = [[r_origin[0], r_origin[1], r_origin[2]]];
        const probeEnts = [sv?.edicts?.[1] || null];
        if (Array.isArray(sv?.edicts)) {
          for (let i = 2; i < sv.edicts.length && probesQ.length < 12; i += 1) {
            const e = sv.edicts[i];
            if (e?.v?.origin && e.v.health > 0 && ((e.v.flags || 0) & 32)) {
              probesQ.push([e.v.origin[0], e.v.origin[1], e.v.origin[2]]);
              probeEnts.push(e);
            }
          }
        }
        for (let i = 0; i < propsManager.props.length && probesQ.length < 16; i += 1) {
          const p = propsManager.props[i];
          if (!p.detonated) { probesQ.push(p.posQ); probeEnts.push(null); }
        }
        const probes = overlay.updateAndRender({
          dtS: dt,
          vieworgQ: r_origin,
          vpnQ: vpn,
          vupQ: vup,
          fovYDeg: camera?.fov || 60,
          entityProbesQ: probesQ,
          clipBottomHud: true,
          stereoActive: xrManager.getMode() === 'stereo-preview',
          ipdM: xrManager.ipdM
        });
        // Apply gentle clamped shockwave knockback to player & nearby monsters
        if (probes && newtime - lastKnockbackAt > 0.25) {
          for (let pi = 0; pi < probes.length && pi < probeEnts.length; pi += 1) {
            const pr = probes[pi];
            const ent = probeEnts[pi];
            if (!pr || !ent?.v?.velocity) continue;
            const thresh = pi === 0 ? 12000 : 10000;
            if (Math.abs(pr.overpressurePa) > thresh) {
              if (pi === 0) {
                lastKnockbackAt = newtime;
                state.fvmKnockbackEvents += 1;
                vignetteAlpha = Math.min(0.65, 0.35 + Math.abs(pr.overpressurePa) / 1e5);
              } else {
                state.monsterShockEvents += 1;
              }
              const qvx = Math.max(-90, Math.min(90, -pr.vel[2] * 18));
              const qvy = Math.max(-90, Math.min(90, -pr.vel[0] * 18));
              const qvz = Math.max(0, Math.min(80, pr.vel[1] * 15));
              if (Number.isFinite(qvx) && Number.isFinite(qvy) && Number.isFinite(qvz)) {
                ent.v.velocity[0] += qvx;
                ent.v.velocity[1] += qvy;
                ent.v.velocity[2] += qvz;
              }
            }
          }
        }
      }

      fpsAccum += dt;
      fpsCount += 1;
      state.frames += 1;

      if (newtime - lastHudUpdate >= 0.15) {
        lastHudUpdate = newtime;
        if (fpsAccum > 0) {
          state.fps = Math.round(fpsCount / fpsAccum);
          fpsAccum = 0;
          fpsCount = 0;
        }
        updateHudReadout(inLevel, r_origin, vpn);
      }
    });
  } catch (err) {
    clearTimeout(loadingFallbackTimer);
    revealHud();
    console.error('ULG-Quake Fatal Error:', err);
    state.uncapturedErrors.push(String(err?.message || err));
    Sys_Error(err?.message || String(err));
  }
}

main();
