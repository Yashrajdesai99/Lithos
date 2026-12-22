import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        '@ui-sdk/core',
        '@ui-sdk/core/number',
        '@ui-sdk/react/accordion',
        '@ui-sdk/react/alert-dialog',
        '@ui-sdk/react/button',
        '@ui-sdk/react/checkbox',
        '@ui-sdk/react/command',
        '@ui-sdk/react/date-input',
        '@ui-sdk/react/dialog',
        '@ui-sdk/react/field',
        '@ui-sdk/react/input',
        '@ui-sdk/react/menu',
        '@ui-sdk/react/popover',
        '@ui-sdk/react/segmented-control',
        '@ui-sdk/react/select',
        '@ui-sdk/react/slider',
        '@ui-sdk/react/switch',
        '@ui-sdk/react/time-input',
        '@ui-sdk/react/toast',
        '@ui-sdk/react/toolbar',
        'gsap',
        'lucide-react',
        'motion/react',
        'ogl',
      ],
    },
    build: {
      cssCodeSplit: true,
      chunkSizeWarningLimit: 800,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
