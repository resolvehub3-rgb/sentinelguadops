import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PUBLIC_SEO_ROUTES,
  generateRobotsTxt,
  generateSitemapXml,
  injectSeoIntoHtml,
  isPrivateNoIndexPath,
  resolveSiteOrigin,
} from './seo';

test('resolveSiteOrigin prioritizes APP_URL and cleans trailing slashes', () => {
  assert.equal(
    resolveSiteOrigin({
      appUrlEnv: 'https://guardops.samleytech.com/dashboard',
      protocol: 'http',
      host: 'localhost:3000',
    }),
    'https://guardops.samleytech.com',
  );

  assert.equal(
    resolveSiteOrigin({
      appUrlEnv: '',
      protocol: 'https, http',
      host: 'example.run.app',
    }),
    'https://example.run.app',
  );
});

test('public SEO routes enforce title and description length guidelines', () => {
  for (const route of PUBLIC_SEO_ROUTES) {
    assert.ok(
      route.title.length >= 30 && route.title.length <= 60,
      `Title out of 30-60 char range for ${route.path}: "${route.title}" (${route.title.length})`,
    );
    assert.ok(
      route.description.length >= 120 && route.description.length <= 160,
      `Description out of 120-160 char range for ${route.path}: "${route.description}" (${route.description.length})`,
    );
  }
});

test('generateRobotsTxt and generateSitemapXml produce valid crawl directives for all marketing routes', () => {
  const origin = 'https://guardops.example.com';
  const robots = generateRobotsTxt(origin);
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Disallow: \/api\//);
  assert.match(robots, /Disallow: \/company\//);
  assert.match(robots, /Sitemap: https:\/\/guardops\.example\.com\/sitemap\.xml/);

  const sitemap = generateSitemapXml(origin, '2026-12-18');
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(sitemap, /<loc>https:\/\/guardops\.example\.com\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/guardops\.example\.com\/features<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/guardops\.example\.com\/pricing<\/loc>/);
  assert.match(sitemap, /<lastmod>2026-12-18<\/lastmod>/);
});

test('isPrivateNoIndexPath isolates auth and portal workspaces from public routes', () => {
  assert.equal(isPrivateNoIndexPath('/'), false);
  assert.equal(isPrivateNoIndexPath('/features'), false);
  assert.equal(isPrivateNoIndexPath('/pricing'), false);
  assert.equal(isPrivateNoIndexPath('/login'), true);
  assert.equal(isPrivateNoIndexPath('/activate'), true);
  assert.equal(isPrivateNoIndexPath('/company/billing'), true);
  assert.equal(isPrivateNoIndexPath('/supervisor'), true);
  assert.equal(isPrivateNoIndexPath('/guard'), true);
  assert.equal(isPrivateNoIndexPath('/admin/companies'), true);
});

test('injectSeoIntoHtml updates canonical, OG tags, robots, and JSON-LD per route', () => {
  const baseHtml = `<!doctype html><html><head>
    <title>Old</title>
    <meta name="description" content="Old desc" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="/" />
    <meta property="og:title" content="Old" />
    <meta property="og:description" content="Old desc" />
    <meta property="og:url" content="/" />
    <meta property="og:image" content="/og.jpg" />
    <meta name="twitter:title" content="Old" />
    <meta name="twitter:description" content="Old desc" />
    <meta name="twitter:image" content="/og.jpg" />
    <script id="sentinel-base-jsonld" type="application/ld+json">{}</script>
  </head><body></body></html>`;

  const pricingHtml = injectSeoIntoHtml(baseHtml, {
    pathname: '/pricing',
    origin: 'https://guardops.example.com',
  });
  assert.match(pricingHtml, /<title>Pricing — GH₵150 \/ month \| Sentinel GuardOps<\/title>/);
  assert.match(pricingHtml, /<link rel="canonical" href="https:\/\/guardops\.example\.com\/pricing" \/>/);
  assert.match(pricingHtml, /<meta property="og:image" content="https:\/\/guardops\.example\.com\/og-sentinel-guardops\.jpg" \/>/);
  assert.match(pricingHtml, /"SoftwareApplication"/);
  assert.match(pricingHtml, /"priceCurrency":"GHS"/);

  const portalHtml = injectSeoIntoHtml(baseHtml, {
    pathname: '/company/overview',
    origin: 'https://guardops.example.com',
  });
  assert.match(portalHtml, /<meta name="robots" content="noindex, nofollow" \/>/);
  assert.equal(/sentinel-base-jsonld/.test(portalHtml), false);
});
