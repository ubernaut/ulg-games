// Shared WebGPU Bootstrapper wrapping ULG2's `webgpuCompat.js` (`src/shared/ulgGpuContext.js`).

import {
  configureCompatibleWebGpuCanvas,
  requestCompatibleWebGpuDevice
} from '@ulg/src/runtime/shared/webgpuCompat.js';

export async function initUlgWebGpu({
  label = 'ulg-games',
  requiredFeatures = [],
  optionalFeatures = ['shader-f16']
} = {}) {
  const wanted = [...new Set([...requiredFeatures, ...optionalFeatures])];
  const raw = await requestCompatibleWebGpuDevice({
    label,
    requiredFeatures: wanted,
    optionalLimits: {
      maxStorageBufferBindingSize: 256 * 1024 * 1024,
      maxBufferSize: 512 * 1024 * 1024
    }
  });
  const device = raw?.device || raw;
  const adapter = raw?.adapter || null;

  const lostState = { lost: false, info: null };
  device.lost?.then((info) => {
    lostState.lost = true;
    lostState.info = info;
    if (info?.reason !== 'destroyed') {
      console.warn(`[${label}] WebGPU device lost:`, info?.reason, info?.message);
    }
  });

  const uncapturedErrors = [];
  device.addEventListener?.('uncapturederror', (ev) => {
    const msg = ev?.error?.message || String(ev?.error || 'unknown');
    uncapturedErrors.push(msg);
    if (uncapturedErrors.length > 32) uncapturedErrors.shift();
    console.error(`[${label}] WebGPU uncaptured error:`, msg);
  });

  const rawInfo = adapter?.info || device.adapterInfo || null;
  const adapterInfo = rawInfo
    ? {
        vendor: rawInfo.vendor || '',
        architecture: rawInfo.architecture || '',
        device: rawInfo.device || '',
        description: rawInfo.description || '',
        isFallbackAdapter: Boolean(rawInfo.isFallbackAdapter)
      }
    : null;

  return {
    device,
    adapterInfo,
    features: [...(device.features || [])],
    limits: {
      maxStorageBufferBindingSize: Number(device.limits?.maxStorageBufferBindingSize) || 128 * 1024 * 1024,
      maxBufferSize: Number(device.limits?.maxBufferSize) || 256 * 1024 * 1024
    },
    get lost() { return lostState.lost; },
    get uncapturedErrors() { return [...uncapturedErrors]; },
    configureCanvas(canvas, options = {}) {
      return configureCompatibleWebGpuCanvas(canvas, device, options);
    }
  };
}
