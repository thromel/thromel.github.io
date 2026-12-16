import { bindings, defineConfig, exports } from 'cf/config';

import * as entrypoint from './worker.mjs' with { type: 'cf-worker' };

export default defineConfig({
  worker: {
    name: 'thromel-portfolio-api',
    workersDev: true,
    previewUrls: false,
    compatibilityDate: '2026-12-15',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint,
    env: {
      ALEPH_API_KEY: bindings.secret(),
      PORTFOLIO_ORIGIN: bindings.text('https://tanzimhromel.com'),
    },
    exports: { QuestionBudget: exports.durableObject({ storage: 'sqlite' }) },
  },
});
