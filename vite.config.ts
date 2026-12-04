import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  server: {
    host: '::', // Listen on IPv6 localhost and dual-stack interfaces for local/network access.
    port: 5173,
    proxy: {
      '/api/tribe': {
        target: process.env.HAPPINESS_TRIBE_API_PROXY || 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
      '/api/ai': {
        target: process.env.HAPPINESS_TRIBE_API_PROXY || 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
      '/api/webhooks': {
        target: process.env.HAPPINESS_TRIBE_API_PROXY || 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
      '/api': {
        target: process.env.NORTHLINE_API_PROXY || 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
    },
  }
})
