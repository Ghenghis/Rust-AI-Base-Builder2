import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react({
    fastRefresh: true
  })],
  build: { 
    chunkSizeWarningLimit: 5000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          ui: ['@mui/material', 'react-bootstrap']
        }
      }
    }
  },
  base: "/Rust-Base-Builder/",
  resolve: {
    alias: {}
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    watch: {
      usePolling: false,
      interval: 100
    },
    hmr: {
      overlay: false,
      port: 5173
    }
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'three',
      '@react-three/fiber', 
      '@react-three/drei',
      '@mui/material',
      'react-bootstrap',
      'lodash',
      'bootstrap'
    ],
    exclude: ['@fortawesome/fontawesome-svg-core'],
    force: false
  },
  esbuild: {
    logOverride: { 'this-is-undefined-in-esm': 'silent' },
    target: 'es2020'
  },
  cacheDir: 'node_modules/.vite'
})
