import { readFileSync, writeFileSync } from 'node:fs';
const value = process.env.SITE_URL;
if (!value) throw new Error('SITE_URL is required, e.g. https://example.github.io/portfolio/');
const url = new URL(value);
if (url.protocol !== 'https:') throw new Error('SITE_URL must use HTTPS');
url.pathname = `${url.pathname.replace(/\/$/, '')}/`;
url.search = '';
url.hash = '';
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const ogImageUrl = new URL('og-image.png', url).href;
const ogImageAlt = 'Francisco Bottazzini — Software Engineering Student, Backend Development &amp; Infrastructure.';
const metadata = [
  `<link rel="canonical" href="${escape(url.href)}" />`,
  `<meta property="og:url" content="${escape(url.href)}" />`,
  `<meta property="og:image" content="${escape(ogImageUrl)}" />`,
  `<meta property="og:image:width" content="1200" />`,
  `<meta property="og:image:height" content="630" />`,
  `<meta property="og:image:alt" content="${ogImageAlt}" />`,
  `<meta name="twitter:image" content="${escape(ogImageUrl)}" />`,
  `<meta name="twitter:image:alt" content="${ogImageAlt}" />`,
].join('\n');
const distDir = new URL('../dist/', import.meta.url);
const file = new URL('index.html', distDir);
const html = readFileSync(file, 'utf8');
writeFileSync(file, html.replace('<!-- deployment-metadata -->', metadata));
const sitemapUrl = new URL('sitemap.xml', url).href;
writeFileSync(new URL('robots.txt', distDir), `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`);
writeFileSync(
  new URL('sitemap.xml', distDir),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${escape(url.href)}</loc>\n  </url>\n</urlset>\n`,
);
console.log(`Production metadata configured for ${url.href}`);
