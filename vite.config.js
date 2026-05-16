const { defineConfig } = require('vite')
const react = require('@vitejs/plugin-react')
const path = require('path')

// Vite config — renderer process only.
// The Electron main/preload scripts are plain CJS run directly by Electron.
module.exports = defineConfig({
  plugins: [react()],
  // Use src/ as the root so index.html resolves correctly
  root: path.join(__dirname, 'src'),
  publicDir: path.join(__dirname, 'public'),
  build: {
    outDir: path.join(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: path.join(__dirname, 'src', 'index.html'),
    },
  },
  resolve: {
    alias: { '@': path.join(__dirname, 'src') },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  // Tell Vite's optimiser not to touch Node-only modules
  optimizeDeps: {
    exclude: ['sql.js'],
  },
})
