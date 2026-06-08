import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const webhook = env.B24_WEBHOOK ?? ''

  const proxyConfig = {};
  if (webhook) {
    try {
      const url = new URL(webhook);
      const pathPrefix = url.pathname.replace(/\/$/, '');
      proxyConfig['/api/b24'] = {
        target: url.origin,
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api\/b24/, pathPrefix),
      };
    } catch {
      // invalid URL, skip proxy
    }
  }

  return {
    plugins: [react()],
    base: './',
    server: { proxy: proxyConfig },
  }
})
