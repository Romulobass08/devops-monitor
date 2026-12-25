import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  ...(mode === 'vercel' ? { envDir: false, envPrefix: [] } : {}),
  define: { 'import.meta.env.VITE_SOCKET_ORIGIN': JSON.stringify(process.env.VITE_SOCKET_ORIGIN ?? '') },
  server: { port: 5179, strictPort: true },
}))
