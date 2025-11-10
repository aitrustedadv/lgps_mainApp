import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Proxy all /api requests to your Lambda API Gateway
      '/api': {
        target: 'https://54dimp2d3g.execute-api.ap-southeast-2.amazonaws.com/Prod',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '') // remove /api prefix
      }
    }
  }
})
