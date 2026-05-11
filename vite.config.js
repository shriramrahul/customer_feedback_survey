import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/ss': {
        target: 'https://ssvfurcity-api.sbmurban.org',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
