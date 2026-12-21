import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(FRONTEND_DIR, 'public');
const SITEMAP_PATH = path.join(PUBLIC_DIR, 'sitemap.xml');

const SITE_URL = 'https://blckofficial.com';

const STATIC_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/shop', changefreq: 'daily', priority: '0.95' },
  { path: '/collections', changefreq: 'weekly', priority: '0.9' },
  { path: '/collections/crew-socks', changefreq: 'weekly', priority: '0.95' },
  { path: '/collections/bamboo', changefreq: 'weekly', priority: '0.95' },
  { path: '/collections/socks-india', changefreq: 'weekly', priority: '0.85' },
  { path: '/collections/socks-delhi', changefreq: 'weekly', priority: '0.85' },
  { path: '/collections/comfortable-socks', changefreq: 'weekly', priority: '0.85' },
  { path: '/collections/men-socks', changefreq: 'weekly', priority: '0.85' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.9' },
  { path: '/policies', changefreq: 'yearly', priority: '0.4' },
  { path: '/policies/shipping', changefreq: 'yearly', priority: '0.4' },
  { path: '/policies/returns', changefreq: 'yearly', priority: '0.4' },
  { path: '/policies/privacy', changefreq: 'yearly', priority: '0.3' },
  { path: '/policies/terms', changefreq: 'yearly', priority: '0.3' },
];

function readEnvApiUrls() {
  const urls = [];
  const envPath = path.join(FRONTEND_DIR, '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^(VITE_BACKEND_URL_PROD|VITE_BACKEND_URL)\s*=\s*(.+)$/);
      if (match) {
        const val = match[2].trim().replace(/^['"]|['"]$/g, '').replace(/\/$/, '');
        if (val) urls.push(val);
      }
    }
  }
  return Array.from(new Set(urls));
}

async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function collectDynamicRoutes() {
  const dynamicEntries = [];
  const apiBases = readEnvApiUrls();

  for (const base of apiBases) {
    const [productsRes, combosRes, bundlesRes, blogsRes] = await Promise.all([
      fetchJsonWithTimeout(`${base}/products?isActive=true&all=true`),
      fetchJsonWithTimeout(`${base}/combo-pairs?isActive=true&all=true`),
      fetchJsonWithTimeout(`${base}/bundle-combos?isActive=true&all=true`),
      fetchJsonWithTimeout(`${base}/blogs?isActive=true&all=true`),
    ]);

    const gotAny =
      Array.isArray(productsRes?.data) ||
      Array.isArray(combosRes?.data) ||
      Array.isArray(bundlesRes?.data) ||
      Array.isArray(blogsRes?.data);

    if (!gotAny) continue;

    (productsRes?.data || []).forEach((item) => {
      if (item?._id && item.isActive !== false && !item.isDeleted) {
        dynamicEntries.push({
          path: `/product/${item._id}`,
          lastmod: item.updatedAt || item.createdAt,
          changefreq: 'weekly',
          priority: '0.85',
        });
      }
    });

    (combosRes?.data || []).forEach((item) => {
      if (item?._id && item.isActive !== false && !item.isDeleted) {
        dynamicEntries.push({
          path: `/combo-pair/${item._id}`,
          lastmod: item.updatedAt || item.createdAt,
          changefreq: 'weekly',
          priority: '0.8',
        });
      }
    });

    (bundlesRes?.data || []).forEach((item) => {
      if (item?._id && item.isActive !== false && !item.isDeleted) {
        dynamicEntries.push({
          path: `/bundle-combo/${item._id}`,
          lastmod: item.updatedAt || item.createdAt,
          changefreq: 'weekly',
          priority: '0.8',
        });
      }
    });

    (blogsRes?.data || []).forEach((item) => {
      if (item?._id && item.isActive !== false && !item.isDeleted) {
        dynamicEntries.push({
          path: `/blog/${item._id}`,
          lastmod: item.updatedAt || item.publishedDate || item.createdAt,
          changefreq: 'monthly',
          priority: '0.7',
        });
      }
    });

    break;
  }

  return dynamicEntries;
}

function readPreservedDynamicRoutes() {
  if (!fs.existsSync(SITEMAP_PATH)) return [];
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const urls = [];
  const matches = xml.matchAll(/<url>[\s\S]*?<loc>(.*?)<\/loc>(?:[\s\S]*?<lastmod>(.*?)<\/lastmod>)?(?:[\s\S]*?<changefreq>(.*?)<\/changefreq>)?(?:[\s\S]*?<priority>(.*?)<\/priority>)?[\s\S]*?<\/url>/g);
  for (const m of matches) {
    const loc = m[1]?.trim() || '';
    if (!loc.startsWith(SITE_URL)) continue;
    const rel = loc.slice(SITE_URL.length) || '/';
    if (/^\/(product|combo-pair|bundle-combo|blog)\//.test(rel)) {
      urls.push({
        path: rel,
        lastmod: m[2]?.trim(),
        changefreq: m[3]?.trim() || 'weekly',
        priority: m[4]?.trim() || '0.8',
      });
    }
  }
  return urls;
}

async function generate() {
  const today = new Date().toISOString().split('T')[0];
  let dynamicRoutes = await collectDynamicRoutes();
  if (dynamicRoutes.length === 0) {
    dynamicRoutes = readPreservedDynamicRoutes();
  }
  const seen = new Set();
  const allRoutes = [...STATIC_ROUTES, ...dynamicRoutes].filter((entry) => {
    if (seen.has(entry.path)) return false;
    seen.add(entry.path);
    return true;
  });

  const urlBlocks = allRoutes
    .map((entry) => {
      const loc = `${SITE_URL}${entry.path === '/' ? '/' : entry.path}`;
      const lastmod = entry.lastmod
        ? new Date(entry.lastmod).toISOString().split('T')[0]
        : today;
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlBlocks}\n</urlset>\n`;

  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  fs.writeFileSync(SITEMAP_PATH, xml, 'utf8');
  console.log(
    `[sitemap] Generated ${allRoutes.length} URLs (${dynamicRoutes.length} dynamic) -> ${SITEMAP_PATH}`
  );
}

generate();
