import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const optionalMedia = [
  ['/audio/ambient.mp3', 'public/audio/ambient.mp3'],
  ['/videos/part1.mp4', 'public/videos/part1.mp4'],
  ['/videos/part2.mp4', 'public/videos/part2.mp4'],
]
  .filter(([, relPath]) => fs.existsSync(path.resolve(__dirname, relPath)))
  .map(([publicUrl]) => publicUrl);

export default defineConfig({
  base: '/',
  plugins: [react()],
  define: {
    __AVAILABLE_OPTIONAL_MEDIA__: JSON.stringify(optionalMedia),
  },
  server: {
    host: true,
    port: 5173,
    watch: {
      ignored: ['**/birthday.html', '**/dist/**'],
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    chunkSizeWarningLimit: 850,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('/three/')) return 'vendor-three';
          if (id.includes('@react-three/')) return 'vendor-r3f';
          if (id.includes('framer-motion') || id.includes('gsap')) return 'vendor-motion';
          return undefined;
        },
      },
    },
  },
});
