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
    host: '0.0.0.0', // Expose server to local network or custom DNS aliases
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.NORTHLINE_API_PROXY || 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
    },
  }
})
