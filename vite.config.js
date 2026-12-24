// File: vite.config.js
// What it is for: tells Vite how to bundle the React screens (src/) into dist/, and tells Vitest where the tests are.
// Uses: @vitejs/plugin-react. Used by: npm run build, npm run dev and npm test.

import { defineConfig } from 'vite'; // Vite's config helper
import react from '@vitejs/plugin-react'; // lets Vite understand JSX

export default defineConfig({ // the settings
  base: './', // relative paths, because Electron loads dist/index.html from disk
  plugins: [react()], // turn on JSX support
  build: { outDir: 'dist' }, // where the bundled screens go
  test: { include: ['tests/**/*.test.js'] }, // where Vitest finds the tests
}); // end of the settings
