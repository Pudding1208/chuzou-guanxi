import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' 讓打包後的檔案可以放在任何路徑（GitHub Pages 子路徑也可以）
export default defineConfig({
  plugins: [react()],
  base: './',
})
