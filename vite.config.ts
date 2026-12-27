import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({mode}) => ({
  plugins: [react()],
  server: {
    port: 1420,
    strictPort: true,
    watch: mode === 'polling'
      ? {usePolling: true, interval: 500, ignored: ['**/src-tauri/**']}
      : undefined,
  },
}));
