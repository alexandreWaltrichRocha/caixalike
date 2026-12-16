#!/usr/bin/env tsx
// Gera sitemap.xml no build
// Execute: npx tsx scripts/generate-sitemap.ts

import { writeFileSync } from 'fs';
import { join } from 'path';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://caixalike.com.br';

const routes = [
  { path: '', changefreq: 'daily', priority: 1.0 },
  { path: '/servicos/', changefreq: 'weekly', priority: 0.9 },
  { path: '/planos/', changefreq: 'weekly', priority: 0.9 },
  { path: '/sobre/', changefreq: 'monthly', priority: 0.7 },
  { path: '/contato/', changefreq: 'monthly', priority: 0.7 },
  { path: '/privacidade/', changefreq: 'yearly', priority: 0.3 },
  { path: '/termos/', changefreq: 'yearly', priority: 0.3 },
];

function generateSitemap() {
  const today = new Date().toISOString().split('T')[0];

  const urls = routes
    .map(
      (route) => `  <url>
    <loc>${BASE_URL}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

const sitemap = generateSitemap();
const outputPath = join(process.cwd(), 'public', 'sitemap.xml');
writeFileSync(outputPath, sitemap);

console.log(`✅ Sitemap gerado em ${outputPath}`);
console.log(`📄 ${routes.length} URLs incluídas`);
