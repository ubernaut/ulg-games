// First-Person Voxel Controller with Pointer Lock, Touch Input & AABB Collision
// (`src/voxelcraft/playerController.js`).

import { WORLD_SIZE_X, WORLD_SIZE_Y, WORLD_SIZE_Z } from './voxelWorld.js';

export function createPlayerController(canvas, world, {
  spawnX = 46.5,
  spawnZ = 56.5
} = {}) {
  const groundY = Math.max(21, world.findSurfaceY(Math.floor(spawnX), Math.floor(spawnZ)) + 1.2);
  const state = {
    pos: [spawnX, groundY, spawnZ],
    vel: [0, 0, 0],
    yaw: -0.22,      // Aim toward blast furnace, cantilever arch, lake & volcanic ridge
    pitch: -0.14,
    flyMode: false,
    onGround: false,
    inWater: false
  };

  const keys = new Set();
  const touchMove = { x: 0, y: 0 };
  let jumpQueued = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const isFormEl = (el) => el && ['SELECT', 'INPUT', 'TEXTAREA'].includes(el.tagName);
  const onKeyDown = (e) => {
    if (isFormEl(e.target) || isFormEl(document.activeElement)) return;
    if ((e.code === 'Space' || e.code === 'Enter') && (e.target?.tagName === 'BUTTON' || document.activeElement?.tagName === 'BUTTON')) return;
    keys.add(e.code);
    if (e.code === 'KeyF') state.flyMode = !state.flyMode;
  };
  const onKeyUp = (e) => keys.delete(e.code);
  const onBlur = () => { keys.clear(); dragging = false; };
  const onMouseDown = (e) => {
    if (document.pointerLockElement === canvas) return;
    if (e.button === 0 || e.button === 1 || e.button === 2) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  };
  const onMouseUp = () => { dragging = false; };
  const onMouseMove = (e) => {
    if (document.pointerLockElement === canvas) {
      state.yaw -= e.movementX * 0.0024;
      state.pitch = Math.max(-1.45, Math.min(1.45, state.pitch - e.movementY * 0.0024));
    } else if (dragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.yaw -= dx * 0.004;
      state.pitch = Math.max(-1.45, Math.min(1.45, state.pitch - dy * 0.004));
    }
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('mousemove', onMouseMove);

  function getForward() {
    const cp = Math.cos(state.pitch);
    return [
      -Math.sin(state.yaw) * cp,
      Math.sin(state.pitch),
      -Math.cos(state.yaw) * cp
    ];
  }

  function getEyePos() {
    return [state.pos[0], state.pos[1] + 1.55, state.pos[2]];
  }

  function setTouchMove(vec) {
    touchMove.x = Number(vec?.x) || 0;
    touchMove.y = Number(vec?.y) || 0;
  }

  function addLookDelta(dx, dy) {
    state.yaw -= (Number(dx) || 0) * 0.0048;
    state.pitch = Math.max(-1.45, Math.min(1.45, state.pitch - (Number(dy) || 0) * 0.0048));
  }

  function triggerJump() {
    jumpQueued = true;
  }

  function collidesAt(px, py, pz) {
    const r = 0.28;
    const h = 1.75;
    for (const dx of [-r, r]) {
      for (const dz of [-r, r]) {
        for (const dy of [0.05, 0.9, h]) {
          if (world.isSolid(Math.floor(px + dx), Math.floor(py + dy), Math.floor(pz + dz))) {
            return true;
          }
        }
      }
    }
    return false;
  }

  function update(dtS) {
    const dt = Math.min(0.05, Math.max(0.001, dtS));
    const sprinting = !state.flyMode && (keys.has('ShiftLeft') || keys.has('ShiftRight'));
    const speed = state.flyMode ? 13.0 : (state.inWater ? 4.4 : (sprinting ? 9.6 : 6.8));
    const fx = -Math.sin(state.yaw);
    const fz = -Math.cos(state.yaw);
    const rx = Math.cos(state.yaw);
    const rz = -Math.sin(state.yaw);

    let mx = 0, mz = 0, my = 0;
    if (keys.has('KeyW')) { mx += fx; mz += fz; }
    if (keys.has('KeyS')) { mx -= fx; mz -= fz; }
    if (keys.has('KeyD')) { mx += rx; mz += rz; }
    if (keys.has('KeyA')) { mx -= rx; mz -= rz; }
    if (Math.abs(touchMove.y) > 0.05) { mx += fx * touchMove.y; mz += fz * touchMove.y; }
    if (Math.abs(touchMove.x) > 0.05) { mx += rx * touchMove.x; mz += rz * touchMove.x; }
    const ml = Math.hypot(mx, mz);
    if (ml > 1) { mx /= ml; mz /= ml; }

    state.inWater = world.isLiquidVoxel(Math.floor(state.pos[0]), Math.floor(state.pos[1] + 0.5), Math.floor(state.pos[2]));
    const wantJump = keys.has('Space') || jumpQueued;

    if (state.flyMode) {
      if (wantJump) my += 1;
      if (keys.has('ShiftLeft') || keys.has('ShiftRight')) my -= 1;
      state.vel[0] = mx * speed;
      state.vel[1] = my * speed;
      state.vel[2] = mz * speed;
    } else {
      state.vel[0] = mx * speed;
      state.vel[2] = mz * speed;
      if (state.inWater) {
        state.vel[1] += wantJump ? 10.0 * dt : -1.5 * dt;
        state.vel[1] *= Math.max(0, 1 - 2.5 * dt);
      } else {
        state.vel[1] -= 21.0 * dt;
        if (wantJump && state.onGround) {
          state.vel[1] = 8.4;
          state.onGround = false;
        }
      }
    }
    jumpQueued = false;

    const nx = Math.max(1, Math.min(WORLD_SIZE_X - 1.5, state.pos[0] + state.vel[0] * dt));
    if (!collidesAt(nx, state.pos[1], state.pos[2])) state.pos[0] = nx;

    const nz = Math.max(1, Math.min(WORLD_SIZE_Z - 1.5, state.pos[2] + state.vel[2] * dt));
    if (!collidesAt(state.pos[0], state.pos[1], nz)) state.pos[2] = nz;

    const ny = Math.max(1, Math.min(WORLD_SIZE_Y + 8, state.pos[1] + state.vel[1] * dt));
    if (!collidesAt(state.pos[0], ny, state.pos[2])) {
      state.pos[1] = ny;
      state.onGround = false;
    } else {
      if (state.vel[1] < 0) state.onGround = true;
      state.vel[1] = 0;
    }
  }

  function dispose() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    canvas.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('mousemove', onMouseMove);
  }

  return {
    state,
    update,
    getForward,
    getEyePos,
    setTouchMove,
    addLookDelta,
    triggerJump,
    clearKeys: onBlur,
    dispose
  };
}
