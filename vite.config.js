import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // No proxy needed anymore — Firebase replaces the backend!
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          // Split Firebase into its own chunk (loads separately)
          'firebase-core': ['firebase/app', 'firebase/auth'],
          'firebase-firestore': ['firebase/firestore'],
          'firebase-storage': ['firebase/storage'],
          // Split React + Router
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // Split charts
          'charts': ['recharts'],
        },
      },
    },
  },
});
