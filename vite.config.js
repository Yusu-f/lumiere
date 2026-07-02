import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves the site at /lumiere/ — build with that base, but keep
// dev at / so the local preview on :4240 is unaffected. Media files are
// referenced base-relative ("media/...") so they work under both.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/lumiere/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 4240,
    strictPort: true,
  },
}))
