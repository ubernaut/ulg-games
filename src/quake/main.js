// ULG-Quake Entry Point (`src/quake/main.js`)
//
// Ports `mrdoob/three-quake` to ULG2:
//   - Real Gate 1-2 PBR materials on every BSP wall, liquid, and entity
//   - PMREM RoomEnvironment + hemisphere/directional lighting for true Fe/Cu/Au reflections
//   - Destructible terrain carving live Quake BSP collision (`world.js` & `pmove.js`)
//   - Live ULG2 WebGPU overlay (MLS-MPM debris/shrapnel + FVM blast/fire/steam + Gate 2 chemistry)

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Sys_Init, Sys_Printf, Sys_Error } from './engine/sys.js';
import { COM_InitArgv } from './engine/common.js';
import { Host_Init, Host_Frame } from './engine/host.js';
import { COM_FetchPak, COM_AddPack, COM_PreloadMaps, COM_SetLooseFileBasePath } from './engine/pak.js';
import { Cbuf_AddText } from './engine/cmd.js';
import { cls, cl } from './engine/client.js';
import { sv } from './engine/server.js';
import { scene, camera } from './engine/gl_rmain.js';
import { r_origin, vpn, vup } from './engine/render.js';
import { renderer } from './engine/vid.js';
import { Draw_CachePicFromPNG } from './engine/gl_draw.js';
import {
  createQuakeDestructionManager,
  setActiveQuakeDestruction
} from './ulgQuakeDestruction.js';
import {
  QUAKE_OCC_CELL_M,
  QUAKE_OCC_DIMS,
  createQuakeUlgOverlay
} from './ulgQuakeOverlay.js';

const parms = {
  basedir: '.',
  argc: 0,
  argv: []
};

function installPbrLighting(targetScene, targetRenderer) {
  if (!targetScene || !targetRenderer) return;
  // Use warm dark background behind carved voids instead of harsh flat black, and moderate PMREM intensity
  targetScene.background = new THREE.Color(0x161210);
  try {
    const pmrem = new THREE.PMREMGenerator(targetRenderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.08).texture;
    targetScene.environment = envTex;
    targetScene.environmentIntensity = 0.28;
    pmrem.dispose();
  } catch (err) {
    console.warn('[ulg-quake] PMREM env setup skipped:', err?.message || err);
  }
  const hemi = new THREE.HemisphereLight(0xd4e2f7, 0x3b312a, 0.38);
  hemi.name = 'ulg_quake_hemi';
  targetScene.add(hemi);

  const dir = new THREE.DirectionalLight(0xfff1dc, 0.45);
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

  const setProgress = (value) => {
    if (loadingProgress) loadingProgress.style.width = `${Math.round(value * 100)}%`;
  };

  const state = {
    ready: false,
    webgpuReady: false,
    mapName: 'e1m1',
    uncapturedErrors: [],
    destructionStats: null,
    physicsTelemetry: null,
    crosshairMaterial: null,
    fps: 0,
    frames: 0,
    triggerTestBlast: null,
    giveArsenal: null,
    resetTerrain: null
  };
  window.__ULG_QUAKE__ = state;

  try {
    Sys_Init();
    COM_InitArgv(parms.argv);

    const destruction = createQuakeDestructionManager({
      worldOriginOffsetQ: [0, 0, 0],
      occGridDims: QUAKE_OCC_DIMS,
      occCellSizeM: QUAKE_OCC_CELL_M,
      domainMinY: -2.0
    });
    setActiveQuakeDestruction(destruction);

    COM_SetLooseFileBasePath('/quake-assets/');
    Sys_Printf('Loading /quake-assets/pak0.pak...\n');
    const pak0 = await COM_FetchPak('/quake-assets/pak0.pak', '/quake-assets/pak0.pak', setProgress);
    if (pak0) {
      COM_AddPack(pak0);
    } else {
      throw new Error('Failed to load /quake-assets/pak0.pak');
    }

    if (typeof COM_PreloadMaps === 'function') {
      try {
        await COM_PreloadMaps(['spinev2', 'rapture1'], '/quake-assets/maps/');
      } catch (err) {
        console.warn('[ulg-quake] Optional DM map preload skipped:', err?.message || err);
      }
    }

    if (loadingLabel) loadingLabel.textContent = 'Starting Quake engine & WebGPU multiphysics...';
    await Host_Init(parms);
    installPbrLighting(scene, renderer);

    try {
      await Draw_CachePicFromPNG('gfx/mainmenu_ext.lmp', '/quake-assets/mainmenu.png');
    } catch {
      // Optional menu graphic
    }

    // Attach ULG2 live WebGPU multiphysics overlay
    let overlay = null;
    try {
      overlay = await createQuakeUlgOverlay({ destructionManager: destruction });
      state.webgpuReady = true;
    } catch (err) {
      console.error('[ulg-quake] ULG2 WebGPU overlay init failed:', err);
      state.uncapturedErrors.push(`WebGPU init: ${err?.message || err}`);
    }

    // Parse URL map parameter (defaults to e1m1 so users jump straight into playable 3D level!)
    const urlParams = new URLSearchParams(window.location.search);
    const requestedMap = urlParams.get('map') || 'e1m1';
    state.mapName = requestedMap;
    if (mapSelect && [...mapSelect.options].some((o) => o.value === requestedMap)) {
      mapSelect.value = requestedMap;
    }
    Cbuf_AddText(`map ${requestedMap}\n`);

    if (loadingOverlay) loadingOverlay.remove();

    // Helper: fire a real explosion blast at the crosshair hit point (or 110 Quake units ahead)
    const triggerTestBlast = () => {
      const hit = destruction.inspectRay(r_origin, vpn, 520);
      const posQ = hit
        ? hit.hitPosQ
        : [r_origin[0] + vpn[0] * 140, r_origin[1] + vpn[1] * 140, r_origin[2] + vpn[2] * 140];
      const res = destruction.applyImpact({
        posQ,
        radiusQ: 96,
        blastEnergyJ: 5.5e5,
        heatJ: 1.4e6,
        peakPressurePa: 2.2e6,
        forceCarve: true,
        weaponKind: 'explosion'
      });
      return { posQ, ...res };
    };

    const giveArsenal = () => Cbuf_AddText('impulse 9\n');
    const resetTerrain = () => {
      destruction.restoreTerrain();
      overlay?.physics?.clearParticles?.();
    };

    state.triggerTestBlast = triggerTestBlast;
    state.giveArsenal = giveArsenal;
    state.resetTerrain = resetTerrain;

    // HUD wiring
    document.getElementById('hud-toggle')?.addEventListener('click', () => {
      document.getElementById('hud-body')?.classList.toggle('collapsed');
    });
    mapSelect?.addEventListener('change', (ev) => {
      const m = ev.target.value;
      state.mapName = m;
      centeredForMap = false;
      Cbuf_AddText(`map ${m}\n`);
    });
    document.getElementById('btn-arsenal')?.addEventListener('click', giveArsenal);
    document.getElementById('btn-blast')?.addEventListener('click', triggerTestBlast);
    document.getElementById('btn-reset')?.addEventListener('click', resetTerrain);
    document.getElementById('btn-recenter')?.addEventListener('click', () => {
      overlay?.recenterPhysicsWindow(r_origin);
    });

    // Debug globals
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

    renderer.setAnimationLoop((timestamp) => {
      const newtime = timestamp / 1000;
      const dt = Math.min(0.05, Math.max(0.001, newtime - oldtime));
      oldtime = newtime;

      Host_Frame(dt);

      const inLevel = Boolean(cl && cl.worldmodel && sv && sv.active);
      if (inLevel && !centeredForMap && destruction.getStats().registeredSurfaces > 0) {
        centeredForMap = true;
        overlay?.recenterPhysicsWindow(r_origin);
        state.ready = true;
      }

      if (overlay && inLevel) {
        overlay.updateAndRender({
          dtS: dt,
          vieworgQ: r_origin,
          vpnQ: vpn,
          vupQ: vup,
          fovYDeg: camera?.fov || 60
        });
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
        const hit = inLevel ? destruction.inspectRay(r_origin, vpn, 1400) : null;
        const dStats = destruction.getStats();
        const pTel = overlay?.getTelemetry?.() || null;

        state.crosshairMaterial = hit;
        state.destructionStats = dStats;
        state.physicsTelemetry = pTel;
        if (overlay?.gpu) {
          state.uncapturedErrors = overlay.gpu.uncapturedErrors;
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
          physReadout.textContent =
            `MPM: ${mpmAct} pts (${mpmMolten} molten)\n` +
            `Carved: ${dStats.carvedCellCount} cells · ${dStats.carvedTriCount} tris\n` +
            `FVM Peak: ${fvmT.toFixed(0)} K · ${fvmP.toFixed(0)} kPa\n` +
            `FPS: ${state.fps} · GPU: ${state.webgpuReady ? 'LIVE' : 'OFF'}`;
        }
      }
    });
  } catch (err) {
    console.error('ULG-Quake Fatal Error:', err);
    state.uncapturedErrors.push(String(err?.message || err));
    Sys_Error(err?.message || String(err));
  }
}

main();
