// Shared Zero-Dependency Mobile Touch Controls (`src/shared/touchControls.js`).
//
// Auto-enables on coarse-pointer (touch/mobile) devices and stays cleanly hidden on
// desktop (with a compact opt-in toggle button so desktop players can preview).
// Supports:
//   - mode: 'fps'   (virtual left thumbstick -> move axes, right drag -> look delta, action buttons)
//   - mode: 'orbit' (Z-level up/down, trigger buttons, tool selector callbacks)

let styleInjected = false;

function injectStyles() {
  if (styleInjected || typeof document === 'undefined') return;
  styleInjected = true;
  const st = document.createElement('style');
  st.id = 'ulg-touch-controls-css';
  st.textContent = `
    .ulg-touch-toggle {
      position: fixed;
      left: 12px;
      bottom: 12px;
      z-index: 45;
      background: rgba(12, 18, 28, 0.72);
      color: #cfe0f5;
      border: 1px solid rgba(130, 170, 220, 0.35);
      border-radius: 8px;
      padding: 5px 10px;
      font: 600 11px/1.2 ui-sans-serif, system-ui, sans-serif;
      backdrop-filter: blur(8px);
      cursor: pointer;
    }
    .ulg-touch-root {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 40;
      display: none;
      user-select: none;
      touch-action: none;
    }
    .ulg-touch-root.visible { display: block; }
    .ulg-touch-stick {
      position: absolute;
      left: 22px;
      bottom: 58px;
      width: 112px;
      height: 112px;
      border-radius: 50%;
      background: rgba(14, 22, 34, 0.42);
      border: 1.5px solid rgba(140, 190, 245, 0.45);
      pointer-events: auto;
      touch-action: none;
    }
    .ulg-touch-knob {
      position: absolute;
      left: 34px;
      top: 34px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(120, 185, 255, 0.55);
      border: 1px solid rgba(220, 240, 255, 0.75);
      pointer-events: none;
      transform: translate(0, 0);
    }
    .ulg-touch-look {
      position: absolute;
      right: 0;
      top: 22%;
      width: 46vw;
      height: 56vh;
      pointer-events: auto;
      touch-action: none;
    }
    .ulg-touch-actions {
      position: absolute;
      right: 18px;
      bottom: 58px;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 8px;
      max-width: 210px;
      pointer-events: auto;
    }
    .ulg-touch-btn {
      min-width: 58px;
      height: 44px;
      padding: 0 12px;
      border-radius: 10px;
      border: 1px solid rgba(145, 195, 250, 0.45);
      background: rgba(16, 26, 40, 0.68);
      color: #e8f1fb;
      font: 700 12px/1 ui-sans-serif, system-ui, sans-serif;
      backdrop-filter: blur(8px);
      touch-action: none;
    }
    .ulg-touch-btn:active {
      background: rgba(68, 148, 255, 0.78);
    }
  `;
  document.head.appendChild(st);
}

/**
 * Mount reusable touch controls onto `container`.
 * @param {{
 *   mode?: 'fps' | 'orbit',
 *   container?: HTMLElement,
 *   actions?: Array<{ label: string, onPress?: () => void, onRelease?: () => void }>,
 *   onMove?: (vec: { x: number, y: number }) => void,
 *   onLook?: (delta: { dx: number, dy: number }) => void
 * }} opts
 */
export function mountTouchControls({
  mode = 'fps',
  container = document.body,
  actions = [],
  onMove = null,
  onLook = null
} = {}) {
  if (typeof document === 'undefined' || !container) {
    return { setVisible() {}, getMove: () => ({ x: 0, y: 0 }), dispose() {} };
  }
  injectStyles();

  const isCoarse = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches || navigator.maxTouchPoints > 1);
  let visible = isCoarse;

  const root = document.createElement('div');
  root.className = `ulg-touch-root${visible ? ' visible' : ''}`;
  container.appendChild(root);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'ulg-touch-toggle';
  toggle.textContent = visible ? 'Hide Touch' : 'Touch UI';
  toggle.addEventListener('click', () => setVisible(!visible));
  container.appendChild(toggle);

  const move = { x: 0, y: 0 };

  if (mode === 'fps') {
    const stick = document.createElement('div');
    stick.className = 'ulg-touch-stick';
    const knob = document.createElement('div');
    knob.className = 'ulg-touch-knob';
    stick.appendChild(knob);
    root.appendChild(stick);

    let stickId = null;
    const maxR = 34;
    const updateStick = (clientX, clientY) => {
      const rect = stick.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const len = Math.hypot(dx, dy);
      if (len > maxR) {
        dx = (dx / len) * maxR;
        dy = (dy / len) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      move.x = dx / maxR;
      move.y = -dy / maxR;
      onMove?.({ x: move.x, y: move.y });
    };
    const resetStick = () => {
      stickId = null;
      knob.style.transform = 'translate(0, 0)';
      move.x = 0;
      move.y = 0;
      onMove?.({ x: 0, y: 0 });
    };
    stick.addEventListener('pointerdown', (e) => {
      stickId = e.pointerId;
      stick.setPointerCapture?.(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    stick.addEventListener('pointermove', (e) => {
      if (e.pointerId !== stickId) return;
      updateStick(e.clientX, e.clientY);
    });
    stick.addEventListener('pointerup', (e) => {
      if (e.pointerId === stickId) resetStick();
    });
    stick.addEventListener('pointercancel', resetStick);

    const look = document.createElement('div');
    look.className = 'ulg-touch-look';
    root.appendChild(look);
    let lookId = null;
    let lastX = 0;
    let lastY = 0;
    look.addEventListener('pointerdown', (e) => {
      lookId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      look.setPointerCapture?.(e.pointerId);
    });
    look.addEventListener('pointermove', (e) => {
      if (e.pointerId !== lookId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      onLook?.({ dx, dy });
    });
    const endLook = (e) => {
      if (e.pointerId === lookId) lookId = null;
    };
    look.addEventListener('pointerup', endLook);
    look.addEventListener('pointercancel', endLook);
  }

  if (actions.length > 0) {
    const bar = document.createElement('div');
    bar.className = 'ulg-touch-actions';
    for (const act of actions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ulg-touch-btn';
      btn.textContent = act.label;
      if (act.onPress) {
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          act.onPress();
        });
      }
      if (act.onRelease) {
        btn.addEventListener('pointerup', () => act.onRelease());
        btn.addEventListener('pointercancel', () => act.onRelease());
      }
      bar.appendChild(btn);
    }
    root.appendChild(bar);
  }

  function setVisible(next) {
    visible = Boolean(next);
    root.classList.toggle('visible', visible);
    toggle.textContent = visible ? 'Hide Touch' : 'Touch UI';
  }

  function dispose() {
    root.remove();
    toggle.remove();
  }

  return {
    setVisible,
    isVisible: () => visible,
    getMove: () => ({ x: move.x, y: move.y }),
    dispose
  };
}
