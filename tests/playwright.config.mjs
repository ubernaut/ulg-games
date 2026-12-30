import { defineConfig } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5178';

export default defineConfig({
  testDir: './e2e',
  testMatch: /\.e2e\.mjs$/,
  timeout: 120_000,
  workers: 1,
  retries: 0,
  use: {
    baseURL,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    trace: 'retain-on-failure',
    launchOptions: {
      args: [
        '--enable-unsafe-webgpu',
        '--use-angle=vulkan',
        '--enable-features=Vulkan,UseSkiaRenderer',
        '--disable-gpu-sandbox'
      ]
    }
  },
  webServer: process.env.PLAYWRIGHT_SKIP_WEB_SERVER === '1'
    ? undefined
    : {
        command: 'npm run dev -- --host 127.0.0.1 --port 5178',
        url: baseURL,
        reuseExistingServer: true,
        timeout: 30_000
      },
  projects: [
    {
      name: 'chromium-vulkan-webgpu',
      use: { browserName: 'chromium' }
    }
  ]
});
