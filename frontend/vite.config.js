import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Em desenvolvimento, /api vai para o backend Express (porta 3001).
    proxy: { '/api': 'http://localhost:3001' },
  },
})
