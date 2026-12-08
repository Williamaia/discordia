/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget =
    env.DISCORDIA_PROXY_TARGET ||
    process.env.DISCORDIA_PROXY_TARGET ||
    'http://localhost:8080'
  const wsTarget = proxyTarget.replace(/^https:/, 'wss:').replace(/^http:/, 'ws:')
  const proxy = {
    target: proxyTarget,
    changeOrigin: true,
    secure: proxyTarget.startsWith('https:'),
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': proxy,
        '/avatars': proxy,
      '/ws': {
        ...proxy,
        target: wsTarget,
        ws: true,
        // Spring rejects Origin localhost:5173; rewrite so EasyPanel accepts the handshake.
        rewriteWsOrigin: true,
        configure: (wsProxy) => {
          wsProxy.on('error', (err) => {
            console.error('[vite] ws proxy error:', err.message)
          })
        },
      },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.ts',
    },
  }
})
