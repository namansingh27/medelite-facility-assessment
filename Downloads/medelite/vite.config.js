import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/cms-api': {
        target: 'https://data.cms.gov',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/cms-api/, ''),
        secure: true,
        configure: (proxy) => {
          proxy.on('error', (err) => console.log('[proxy error]', err.message))
          proxy.on('proxyReq', (_, req) => console.log('[proxy →]', req.url))
          proxy.on('proxyRes', (res) => console.log('[proxy ←]', res.statusCode))
        },
      },
    },
  },
})
