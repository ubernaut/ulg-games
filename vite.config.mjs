import { defineConfig } from 'vite';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const candidateEntries = {
  index: resolve(repoRoot, 'index.html'),
  quake: resolve(repoRoot, 'quake.html'),
  voxelcraft: resolve(repoRoot, 'voxelcraft.html'),
  fortress: resolve(repoRoot, 'fortress.html'),
  roadrash: resolve(repoRoot, 'roadrash.html')
};
const activeBuildInputs = Object.fromEntries(
  Object.entries(candidateEntries).filter(([, p]) => existsSync(p))
);
const ulg2Root = '/home/cos/.cache/ulg-worktrees/ulg2';
const peercomputeRoot = '/home/cos/projects/peercompute';
const peercomputePkgRoot = join(peercomputeRoot, 'peercompute/src/peercompute');
const marchingCubesRoot = '/home/cos/projects/webgpu-marching-cubes';
const quakeAssetsFallbackRoot = '/home/cos/projects/three-quake-tui';
const localModelPath = '/home/cos/.cache/peercompute-lora-native-20261111/Qwen2.5-0.5B.Q4_K_M.gguf';
const localGemmaPath = '/home/cos/.cache/peercompute-gemma4-native-20261111/gemma-4-12B-it-uncensored-Q4_K_M.gguf';
const wllamaAssetsRoot = join(peercomputeRoot, 'node_modules/@wllama/wllama');

const MIME_MAP = {
  '.wasm': 'application/wasm',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.gguf': 'application/octet-stream',
  '.pak': 'application/octet-stream',
  '.bsp': 'application/octet-stream',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

function sendFileWithRange(req, res, filePath, contentTypeOverride = null) {
  if (!existsSync(filePath)) return false;
  const st = statSync(filePath);
  if (!st.isFile()) return false;
  const total = st.size;
  const ext = extname(filePath).toLowerCase();
  const contentType = contentTypeOverride || MIME_MAP[ext] || 'application/octet-stream';

  res.setHeader('Content-Type', contentType);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');

  if (req.method === 'HEAD') {
    res.setHeader('Content-Length', String(total));
    res.statusCode = 200;
    res.end();
    return true;
  }

  const rangeHeader = req.headers.range;
  if (rangeHeader && typeof rangeHeader === 'string') {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
    if (!match) {
      res.statusCode = 416;
      res.setHeader('Content-Range', `bytes */${total}`);
      res.end();
      return true;
    }
    let start = match[1] === '' ? null : Number.parseInt(match[1], 10);
    let end = match[2] === '' ? null : Number.parseInt(match[2], 10);
    if (start === null && end !== null) {
      start = Math.max(0, total - end);
      end = total - 1;
    } else {
      if (start === null) start = 0;
      if (end === null || end >= total) end = total - 1;
    }
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start > end || start >= total) {
      res.statusCode = 416;
      res.setHeader('Content-Range', `bytes */${total}`);
      res.end();
      return true;
    }
    const chunkSize = end - start + 1;
    res.statusCode = 206;
    res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
    res.setHeader('Content-Length', String(chunkSize));
    createReadStream(filePath, { start, end }).pipe(res);
    return true;
  }

  res.statusCode = 200;
  res.setHeader('Content-Length', String(total));
  createReadStream(filePath).pipe(res);
  return true;
}

function safeSubpath(baseDir, relPath) {
  const cleaned = normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const full = resolve(baseDir, cleaned);
  if (!full.startsWith(resolve(baseDir))) return null;
  return full;
}

function ulgGamesAssetsPlugin() {
  const handler = (req, res, next) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');

    const rawUrl = (req.url || '').split('?')[0];

    if (rawUrl === '/local-models/Qwen2.5-0.5B.Q4_K_M.gguf') {
      if (sendFileWithRange(req, res, localModelPath, 'application/octet-stream')) return;
      res.statusCode = 404;
      res.end('Local GGUF model not found');
      return;
    }

    if (rawUrl === '/local-models/gemma-4-12B-it-uncensored-Q4_K_M.gguf') {
      if (sendFileWithRange(req, res, localGemmaPath, 'application/octet-stream')) return;
      res.statusCode = 404;
      res.end('Local Gemma GGUF model not found');
      return;
    }

    if (rawUrl.startsWith('/quake-assets/')) {
      const rel = decodeURIComponent(rawUrl.slice('/quake-assets/'.length));
      const primary = safeSubpath(join(repoRoot, 'public/quake-assets'), rel);
      if (primary && sendFileWithRange(req, res, primary)) return;
      const fallback = safeSubpath(quakeAssetsFallbackRoot, rel);
      if (fallback && sendFileWithRange(req, res, fallback)) return;
      res.statusCode = 404;
      res.end('Quake asset not found');
      return;
    }

    if (rawUrl.startsWith('/wllama-assets/')) {
      const rel = decodeURIComponent(rawUrl.slice('/wllama-assets/'.length));
      const target = safeSubpath(wllamaAssetsRoot, rel);
      if (target && sendFileWithRange(req, res, target)) return;
      res.statusCode = 404;
      res.end('Wllama asset not found');
      return;
    }

    next();
  };

  return {
    name: 'ulg-games-assets-plugin',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [ulgGamesAssetsPlugin()],
  resolve: {
    alias: [
      { find: 'peercompute/core', replacement: join(peercomputePkgRoot, 'core.js') },
      { find: 'peercompute/inference', replacement: join(peercomputePkgRoot, 'inference.js') },
      { find: '@ulg-core', replacement: join(ulg2Root, 'ulg-core') },
      { find: '@ulg-view', replacement: join(ulg2Root, 'ulg-view') },
      { find: '@ulg-gpu-abi', replacement: join(ulg2Root, 'ulg-gpu-abi') },
      { find: '@ulg', replacement: ulg2Root },
      { find: '@peercompute-root', replacement: peercomputeRoot },
      { find: '@peercompute', replacement: peercomputePkgRoot },
      { find: 'three-webgpu-marching-cubes', replacement: marchingCubesRoot },
      { find: '@wllama/wllama', replacement: wllamaAssetsRoot },
      { find: '@huggingface/transformers', replacement: join(peercomputeRoot, 'node_modules/@huggingface/transformers') },
      { find: 'onnxruntime-web', replacement: join(peercomputeRoot, 'node_modules/onnxruntime-web') }
    ]
  },
  server: {
    host: '127.0.0.1',
    port: 5178,
    allowedHosts: ['.ts.net', 'fastbox.tail5c077c.ts.net', 'localhost', '127.0.0.1'],
    fs: {
      allow: [
        repoRoot,
        ulg2Root,
        peercomputeRoot,
        marchingCubesRoot,
        quakeAssetsFallbackRoot,
        '/home/cos/.cache/peercompute-lora-native-20261111',
        '/home/cos/.cache/peercompute-gemma4-native-20261111'
      ]
    }
  },
  worker: {
    format: 'es'
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      input: activeBuildInputs
    }
  }
});
