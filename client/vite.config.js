import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // The preview build is opened from a sub-folder, so its file links must be relative.
  base: mode === 'preview' ? './' : '/',
  test: { environment: 'jsdom', globals: true, setupFiles: './src/test-setup.js' },
}))
