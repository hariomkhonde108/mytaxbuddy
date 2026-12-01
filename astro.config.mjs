import { defineConfig } from 'astro/config';
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL || (productionHost ? `https://${productionHost}` : 'https://rupee-ledger.vercel.app');
export default defineConfig({ site, trailingSlash: 'always', devToolbar: { enabled: false }, telemetry: false });
