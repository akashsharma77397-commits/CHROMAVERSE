import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base: the build works under https://<user>.github.io/<repo>/ for any repo name.
  base: './',
  // Phaser is large by nature; raise the warning limit instead of splitting it.
  build: { chunkSizeWarningLimit: 1600 }
});
