import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteStaticCopy } from 'vite-plugin-static-copy'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: path.resolve(__dirname, 'node_modules/onnxruntime-web/dist/*.wasm'),
          dest: '.'
        },
        {
          src: path.resolve(__dirname, 'node_modules/onnxruntime-web/dist/*.mjs'),
          dest: '.'
        }
      ],
      // This prevents the build from crashing if the glob doesn't match (safety net)
      allowEmpty: true
    })
  ],
  optimizeDeps: {
    exclude: ['onnxruntime-web']
  }
})