import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'
import compression from 'vite-plugin-compression'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Add compression plugin for production
    process.env.NODE_ENV === 'production' ? compression() : null
  ].filter(Boolean),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE_URL || 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          // Split vendor code into separate chunks
          'vendor-react': ['react', 'react-dom'],
          'vendor-zustand': ['zustand'],
          'vendor-axios': ['axios'],
          'vendor-router': ['react-router-dom'],
          // Group components together
          'components-common': [
            path.resolve(__dirname, 'src/components/SidebarNavigation.tsx'),
            path.resolve(__dirname, 'src/components/TopNavigationBar.tsx'),
            path.resolve(__dirname, 'src/components/ProtectedRoute.tsx'),
          ],
          // Group stores together
          'stores-common': [
            path.resolve(__dirname, 'src/store/authStore.ts'),
            path.resolve(__dirname, 'src/store/projectsStore.ts'),
            path.resolve(__dirname, 'src/store/usersStore.ts'),
            path.resolve(__dirname, 'src/store/eventsStore.ts'),
          ],
        },
        // Enable code splitting for dynamic imports
        format: 'es',
      },
    },
    // Enable compression for smaller bundle size
    chunkSizeWarningLimit: 1000, // Increase limit to avoid warnings for large chunks
  },
  define: {
    'process.env': process.env,
  },
})