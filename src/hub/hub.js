import { initUlgWebGpu } from '../shared/ulgGpuContext.js';
import { createUlgWebXrManager } from '../shared/ulgWebXr.js';

async function probe() {
  const dot = document.getElementById('gpu-dot');
  const label = document.getElementById('gpu-label');
  const modelStatus = document.getElementById('model-status');
  const state = { webgpu: false, adapter: null, webxr: null, localModelAvailable: false, localModelBytes: 0 };

  try {
    const gpu = await initUlgWebGpu({ label: 'ulg-hub-probe', optionalFeatures: ['shader-f16'] });
    state.webgpu = true;
    state.adapter = gpu.adapterInfo;
    state.shaderF16 = gpu.features.includes('shader-f16');
    dot.classList.add('ok');
    const name = gpu.adapterInfo?.description || gpu.adapterInfo?.architecture || gpu.adapterInfo?.vendor || 'WebGPU Ready';
    label.textContent = `WebGPU Ready · ${name}${state.shaderF16 ? ' · f16' : ''}`;
    try { gpu.device?.destroy?.(); } catch {}
  } catch (err) {
    dot.classList.add('err');
    label.textContent = `WebGPU Error: ${err?.message || err}`;
  }

  try {
    const xr = createUlgWebXrManager({ mode: 'probe' });
    state.webxr = await xr.probeSupport();
    xr.dispose();
    if (state.webgpu) {
      label.textContent += state.webxr.immersiveVr ? ' · WebXR HMD' : ' · WebXR SBS';
    }
  } catch (err) {
    state.webxrError = String(err?.message || err);
  }

  try {
    const res = await fetch('./local-models/Qwen2.5-0.5B.Q4_K_M.gguf', { method: 'HEAD' });
    if (res.ok) {
      const len = Number(res.headers.get('content-length') || 0);
      state.localModelAvailable = true;
      state.localModelBytes = len;
      const mb = (len / (1024 * 1024)).toFixed(0);
      modelStatus.textContent = `PeerCompute Local GGUF: Qwen2.5-0.5B Q4_K_M ready (${mb} MB, Range enabled)`;
    } else {
      modelStatus.textContent = 'PeerCompute GGUF: Browser HF Stream ready (IndexedDB cached on GitHub Pages)';
    }
  } catch (err) {
    modelStatus.textContent = `PeerCompute probe error: ${err?.message || err}`;
  }

  window.__ULG_HUB__ = state;
}

probe();
