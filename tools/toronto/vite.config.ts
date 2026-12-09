import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import prefixer from 'postcss-prefix-selector';

/*
 * ES modules for Campfire, one per activity: ttc.js (the model railway), season.js (the season
 * wheel) and weather.js (the weather street), with their shared React and styles split out.
 * Campfire loads them with import() from server/public/js/activities/{ttc,season,weather}.js.
 *
 * The season page's stylesheet is written for a whole page (:root variables, html, body,
 * bare button and a rules). The activity renders inside a shadow root
 * (server/public/js/activities/toronto.js), and every rule is also scoped here to .season-root, the element each
 * mount() renders into, so none of it reaches the rest of Campfire.
 */
const SCOPE = '.season-root';

export default defineConfig({
  plugins: [react()],
  define: { 'process.env.NODE_ENV': '"production"' },
  css: {
    postcss: {
      plugins: [
        prefixer({
          prefix: SCOPE,
          transform(prefix: string, selector: string, prefixed: string) {
            if (/^\.(season-root|toronto-mount)\b/.test(selector)) return selector;
            if (/^(:root|html|body)\b/.test(selector)) return selector.replace(/^(:root|html|body)(,\s*(html|body))?/, prefix);
            return prefixed;
          },
        }),
      ],
    },
  },
  build: {
    outDir: '../../server/public/js/activities/toronto',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: { ttc: 'src/campfire/ttc.tsx', season: 'src/campfire/season.tsx', weather: 'src/campfire/weather.tsx' },
      formats: ['es'],
    },
    rollupOptions: { output: { assetFileNames: 'toronto[extname]', chunkFileNames: '[name]-[hash].js' } },
  },
});
