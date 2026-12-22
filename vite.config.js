import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const port = Number(env.VITE_PORT || env.PORT || process.env.PORT) || 3000;
  const backendPort =
    Number(env.VITE_BACKEND_PORT || env.BACKEND_PORT || process.env.BACKEND_PORT) || 5000;
  const apiTarget =
    env.VITE_PROXY_TARGET || env.VITE_API_URL || `http://localhost:${backendPort}`;

  return {
    plugins: [react()],
    server: {
      host: true,
      port,
      open: true,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
    preview: {
      host: true,
      port,
    },
  };
});
