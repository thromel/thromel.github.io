import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [cloudflare()],
  // Pass OPTIONS through to the same origin checks as deployed requests.
  server: { cors: false },
});
