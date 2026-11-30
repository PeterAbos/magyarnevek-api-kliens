import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// Fejlesztés közben a /api hívásokat a Vite továbbítja a magyarnevek.hu felé,
// így nincs CORS-gond, és az Origin fejlécet mi állítjuk be.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [vue()],
    server: {
      proxy: {
        '/api': {
          target: 'https://magyarnevek.hu',
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('proxyReq', (req) => {
              req.setHeader('Origin', env.VITE_API_ORIGIN || 'http://localhost:5173')
            })
          }
        }
      }
    }
  }
})
