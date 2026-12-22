import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Bản build phải mở được bằng cách bấm đúp dist/index.html (file://).
// Browser chặn ES module và thuộc tính crossorigin trên file://, nên gói thành một IIFE và nạp bằng <script defer>.
const openFromDisk = {
  name: 'open-from-disk',
  apply: 'build',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler: html => html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/ crossorigin(?=[ >])/g, ''),
  },
}

export default defineConfig({
  base: './',
  plugins: [vue(), openFromDisk],
  build: {
    modulePreload: false,
    rollupOptions: { output: { format: 'iife' } },
  },
})
