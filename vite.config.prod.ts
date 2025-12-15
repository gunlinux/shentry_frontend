import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'
import compression from 'vite-plugin-compression'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      // Enable gzip and brotli compression for production builds
      compression({ algorithm: 'gzip' }),
      compression({ algorithm: 'brotliCompress' }),
    ],
    define: {
      'process.env': env,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false, // Disable sourcemaps in production to reduce bundle size
      minify: 'esbuild', // Use esbuild for faster builds
      cssCodeSplit: true, // Split CSS into smaller chunks
      rollupOptions: {
        output: {
          // Optimize code splitting
          manualChunks: {
            // Split vendor code into separate chunks
            'vendor-react': ['react', 'react-dom'],
            'vendor-router': ['react-router-dom'],
            'vendor-zustand': ['zustand'],
            'vendor-axios': ['axios'],
            // Group common components
            'components-common': [
              path.resolve(__dirname, 'src/components/SidebarNavigation.tsx'),
              path.resolve(__dirname, 'src/components/TopNavigationBar.tsx'),
              path.resolve(__dirname, 'src/components/Layout.tsx'),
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
        },
      },
      chunkSizeWarningLimit: 1000, // Increase limit to avoid warnings for large chunks
    },
    // Optimize for production
    server: {
      open: false, // Don't open browser on start
    },
  }
})