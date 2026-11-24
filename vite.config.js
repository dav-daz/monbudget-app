import { defineConfig } from 'vite';
import { resolve } from 'path';
import tailwindcss from '@tailwindcss/vite';
import vituum from 'vituum';
import twig from '@vituum/vite-plugin-twig';

export default defineConfig({
  plugins: [
    tailwindcss(), // Toujours en premier
    vituum(),      // Utilise src/pages par défaut
    twig({
      namespaces: {
        layouts: resolve(__dirname, 'src/layouts'),
        components: resolve(__dirname, 'src/components'),
      },
    }),
  ],
  build: {
    rollupOptions: {
      input: ['./src/pages/**/*.twig'],
    },
  },
});