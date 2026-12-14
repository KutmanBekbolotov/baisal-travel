import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
 plugins: [react()],
 define: { 'import.meta.env.VITE_WHATSAPP_ONLY': JSON.stringify(process.env.VITE_WHATSAPP_ONLY ?? (process.env.NETLIFY === 'true' ? 'true' : 'false')) },
 build: { outDir: 'dist/client', emptyOutDir: true },
 server: {host:'0.0.0.0',allowedHosts:['terminal.local'],proxy:{'/api':'http://127.0.0.1:3001'}}
})
