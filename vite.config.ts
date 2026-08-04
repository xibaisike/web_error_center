import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
      allowedHosts: ["393262-proxy-5173.dsw-gateway-cn-beijing.data.aliyun.com"],
  }
})
