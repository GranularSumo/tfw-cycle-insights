import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  },
  clearScreen: false,
  plugins: [react()],
  test: {
    // explicitly ignore everything under src/e2e
    exclude: ['src/e2e/**'],
  },
  
});
