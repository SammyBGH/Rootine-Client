import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : '';
const isPreviewDeployment = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production';
const configured = isPreviewDeployment ? '' : (process.env.VITE_SITE_URL || productionHost).trim();
let origin = '';
try {
  const url = new URL(configured);
  if (url.protocol === 'https:') origin = url.origin;
} catch {}

const output = resolve('dist');
await mkdir(output, {recursive: true});
const indexPath = resolve(output, 'index.html');
const indexHtml = await readFile(indexPath, 'utf8');
await writeFile(indexPath, indexHtml.replaceAll('__ROOTINE_SITE_ORIGIN__', origin));
const robots = origin
  ? `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /account\nDisallow: /checkout\nSitemap: ${origin}/sitemap.xml\n`
  : 'User-agent: *\nDisallow: /\n';
const sitemap = origin
  ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url></urlset>\n`
  : '';
await writeFile(resolve(output, 'robots.txt'), robots);
if (sitemap) await writeFile(resolve(output, 'sitemap.xml'), sitemap);
console.log(origin ? `SEO files generated for ${origin}` : 'SEO files generated with indexing disabled until VITE_SITE_URL is configured.');
