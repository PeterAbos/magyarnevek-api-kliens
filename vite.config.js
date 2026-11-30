import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// A kliens a saját szerverének /api útvonalára hív. Ez a proxy továbbítja a kéréseket
// a magyarnevek.hu felé, és itt, a szerver oldalon teszi hozzá az azonosítókat.
// Az API_CLIENT_ID és az API_KEY nem VITE_ előtagú, ezért nem kerül a böngészős kódba.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  if (!env.API_CLIENT_ID || !env.API_KEY) {
    console.warn('\n[magyarnevek] Hiányzik az API_CLIENT_ID vagy az API_KEY a .env fájlból.\n')
  }

  const proxy = {
    '/api': {
      target: 'https://magyarnevek.hu',
      changeOrigin: true,
      configure: (p) => {
        p.on('proxyReq', (req) => {
          req.setHeader('x-client-id', env.API_CLIENT_ID || '')
          req.setHeader('x-api-key', env.API_KEY || '')
          // Az API-nak nem kell Origin: a böngésző által küldött, az oldal címét eláruló
          // fejléceket eltávolítjuk, hogy ne zavarjanak be (a Bruno sem küld ilyet)
          for (const h of ['origin', 'referer']) req.removeHeader(h)
        })
      }
    }
  }

  return { plugins: [vue()], server: { proxy }, preview: { proxy } }
})