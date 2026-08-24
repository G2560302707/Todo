import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // 相对路径，便于挂到任意子目录
  base: './',
  server: {
    port: 5173,
    open: true,
    watch: {
      ignored: ['**/dist.zip', '**/*.zip', '**/release/**'],
    },
  },
  preview: {
    port: 4173,
  },
})
