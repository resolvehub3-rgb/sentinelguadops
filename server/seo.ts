export interface PublicSeoRouteConfig {
  path: string;
  title: string;
  description: string;
  keywords: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  schemaType: 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage';
}

export const SITE_NAME = 'Sentinel GuardOps';
export const ORGANIZATION_NAME = 'Samley Technologies';
export const OG_IMAGE_PATH = '/og-sentinel-guardops.jpg';
export const OG_IMAGE_ALT =
  'Sentinel GuardOps security operations command room with live dispatch and perimeter monitoring';

export const PUBLIC_SEO_ROUTES: PublicSeoRouteConfig[] = [
  {
    path: '/',
    title: 'Sentinel GuardOps — Security Operations Platform',
    description:
      'Manage security guards, verify shift attendance, log digital occurrence books, and monitor live operations across sites with Sentinel GuardOps.',
    keywords:
      'security operations platform, guard management software, guard attendance tracking, digital occurrence book, live guard GPS, Sentinel GuardOps, Samley Technologies',
    changefreq: 'weekly',
    priority: '1.0',
    schemaType: 'WebPage',
  },
  {
    path: '/features',
    title: 'Platform Features | Sentinel GuardOps',
    description:
      'Explore 12 security operations modules including live guard GPS tracking, digital occurrence books, incident reporting, and supervisor shift reviews.',
    keywords:
      'security guard tracking features, digital occurrence book, incident reporting software, supervisor shift review, guard mobile app',
    changefreq: 'weekly',
    priority: '0.9',
    schemaType: 'CollectionPage',
  },
  {
    path: '/how-it-works',
    title: 'How It Works | Sentinel GuardOps',
    description:
      'See how private security companies register, set up client sites and guards, capture live field logs, and verify shift reports in four steps.',
    keywords:
      'security company workflow, guard deployment onboarding, shift verification process, field patrol reporting',
    changefreq: 'monthly',
    priority: '0.8',
    schemaType: 'WebPage',
  },
  {
    path: '/pricing',
    title: 'Pricing — GH₵150 / month | Sentinel GuardOps',
    description:
      'Transparent subscription pricing for private security companies. One flat GH₵150 monthly rate covers management, supervisor, and guard operations.',
    keywords:
      'security software pricing Ghana, guard management subscription, flat monthly security operations pricing, GH₵150',
    changefreq: 'weekly',
    priority: '0.9',
    schemaType: 'WebPage',
  },
  {
    path: '/about',
    title: 'About Us | Sentinel GuardOps by Samley',
    description:
      'Learn how Samley Technologies built Sentinel GuardOps to modernize guard coordination, incident accountability, and site oversight for security firms.',
    keywords:
      'Samley Technologies, Sentinel GuardOps about, private security software Ghana, security workforce management',
    changefreq: 'monthly',
    priority: '0.7',
    schemaType: 'AboutPage',
  },
  {
    path: '/contact',
    title: 'Contact Us | Sentinel GuardOps',
    description:
      'Contact the Sentinel GuardOps team for security company onboarding, platform demonstrations, live deployment setup, or billing support.',
    keywords:
      'contact Sentinel GuardOps, Samley Technologies support, security software onboarding Ghana',
    changefreq: 'monthly',
    priority: '0.7',
    schemaType: 'ContactPage',
  },
  {
    path: '/register',
    title: 'Register Your Security Company | Sentinel GuardOps',
    description:
      'Create your Sentinel GuardOps company workspace to organize guards, supervisors, client sites, and verified shift reports for GH₵150 per month.',
    keywords:
      'register security company, guard management trial, security operations signup, Sentinel GuardOps registration',
    changefreq: 'monthly',
    priority: '0.8',
    schemaType: 'WebPage',
  },
];

const PRIVATE_NOINDEX_PREFIXES = [
  '/login',
  '/activate',
  '/company',
  '/supervisor',
  '/guard',
  '/admin',
];

export function normalizePathname(pathname: string): string {
  const withoutQuery = pathname.split('?')[0]?.split('#')[0] || '/';
  if (withoutQuery.length > 1 && withoutQuery.endsWith('/')) {
    return withoutQuery.slice(0, -1);
  }
  return withoutQuery || '/';
}

export function isPrivateNoIndexPath(pathname: string): boolean {
  const normalized = normalizePathname(pathname).toLowerCase();
  return PRIVATE_NOINDEX_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  );
}

export function resolvePublicSeoRoute(pathname: string): PublicSeoRouteConfig {
  const normalized = normalizePathname(pathname);
  return PUBLIC_SEO_ROUTES.find((route) => route.path === normalized) ?? PUBLIC_SEO_ROUTES[0];
}

export function resolveSiteOrigin({
  appUrlEnv,
  protocol,
  host,
}: {
  appUrlEnv?: string;
  protocol?: string;
  host?: string;
}): string {
  const trimmedEnv = (appUrlEnv || '').trim();
  if (trimmedEnv) {
    try {
      const parsed = new URL(trimmedEnv);
      return `${parsed.protocol}//${parsed.host}`;
    } catch {
      // fall back to request headers
    }
  }

  const safeHost = (host || 'localhost:3000').split(',')[0].trim() || 'localhost:3000';
  const safeProtocol = (protocol || '').split(',')[0].trim().toLowerCase() === 'https'
    ? 'https'
    : 'http';

  return `${safeProtocol}://${safeHost}`;
}

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function generateRobotsTxt(origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return [
    'User-agent: *',
    'Allow: /',
    'Allow: /features',
    'Allow: /how-it-works',
    'Allow: /pricing',
    'Allow: /about',
    'Allow: /contact',
    'Allow: /register',
    'Disallow: /api/',
    'Disallow: /ws',
    'Disallow: /company/',
    'Disallow: /supervisor/',
    'Disallow: /guard/',
    'Disallow: /admin/',
    'Disallow: /login',
    'Disallow: /activate',
    '',
    `Sitemap: ${cleanOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function generateSitemapXml(
  origin: string,
  lastmod = new Date().toISOString().slice(0, 10),
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const urls = PUBLIC_SEO_ROUTES.map((route) => {
    const loc = route.path === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${route.path}`;
    return [
      '  <url>',
      `    <loc>${escapeHtmlAttr(loc)}</loc>`,
      `    <lastmod>${escapeHtmlAttr(lastmod)}</lastmod>`,
      `    <changefreq>${route.changefreq}</changefreq>`,
      `    <priority>${route.priority}</priority>`,
      '  </url>',
    ].join('\n');
  }).join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n');
}

export function buildBaseGraphJsonLd(origin: string): Record<string, unknown> {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${cleanOrigin}/#organization`,
        name: ORGANIZATION_NAME,
        brand: SITE_NAME,
        url: `${cleanOrigin}/`,
        logo: `${cleanOrigin}/assets/aistudio/Sentinel_GuardOps_Security_Logo_b23e1fe6.png`,
      },
      {
        '@type': 'WebSite',
        '@id': `${cleanOrigin}/#website`,
        url: `${cleanOrigin}/`,
        name: SITE_NAME,
        publisher: {
          '@id': `${cleanOrigin}/#organization`,
        },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${cleanOrigin}/#software`,
        name: SITE_NAME,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, iOS, Android',
        url: `${cleanOrigin}/`,
        image: `${cleanOrigin}${OG_IMAGE_PATH}`,
        description:
          'B2B security operations management platform for private security companies to coordinate guards, supervisors, shift attendance, digital occurrence books, and live GPS tracking.',
        creator: {
          '@id': `${cleanOrigin}/#organization`,
        },
        offers: {
          '@type': 'Offer',
          price: '150',
          priceCurrency: 'GHS',
          availability: 'https://schema.org/InStock',
          url: `${cleanOrigin}/pricing`,
        },
      },
    ],
  };
}

function replaceOrInjectTag(
  html: string,
  pattern: RegExp,
  replacement: string,
): string {
  if (pattern.test(html)) {
    return html.replace(pattern, replacement);
  }
  return html.replace('</head>', `  ${replacement}\n  </head>`);
}

export function injectSeoIntoHtml(
  html: string,
  {
    pathname,
    origin,
  }: {
    pathname: string;
    origin: string;
  },
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const normalizedPath = normalizePathname(pathname);
  const noIndex = isPrivateNoIndexPath(normalizedPath);
  const route = resolvePublicSeoRoute(normalizedPath);

  const title = noIndex
    ? normalizedPath.startsWith('/activate')
      ? 'Accept Invite & Set Password | Sentinel GuardOps'
      : 'Portal Access | Sentinel GuardOps'
    : route.title;

  const description = noIndex
    ? 'Authorized Sentinel GuardOps portal access for security company management, field supervisors, and deployed guards.'
    : route.description;

  const canonicalUrl =
    normalizedPath === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${normalizedPath}`;
  const ogImageUrl = `${cleanOrigin}${OG_IMAGE_PATH}`;
  const robotsContent = noIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  let output = html;
  output = replaceOrInjectTag(
    output,
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlAttr(title)}</title>`,
  );
  output = replaceOrInjectTag(
    output,
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${escapeHtmlAttr(description)}" />`,
  );
  output = replaceOrInjectTag(
    output,
    /<meta\s+name="keywords"[^>]*>/i,
    `<meta name="keywords" content="${escapeHtmlAttr(route.keywords)}" />`,
  );
  output = replaceOrInjectTag(
    output,
    /<meta\s+name="robots"[^>]*>/i,
    `<meta name="robots" content="${robotsContent}" />`,
  );
  output = replaceOrInjectTag(
    output,
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
  );
  output = replaceOrInjectTag(
    output,
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`,
  );
  output = replaceOrInjectTag(
    output,
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`,
  );
  output = replaceOrInjectTag(
    output,
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
  );
  output = replaceOrInjectTag(
    output,
    /<meta\s+property="og:image"[^>]*>/i,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
  );
  output = replaceOrInjectTag(
    output,
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`,
  );
  output = replaceOrInjectTag(
    output,
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`,
  );
  output = replaceOrInjectTag(
    output,
    /<meta\s+name="twitter:image"[^>]*>/i,
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
  );

  if (!noIndex) {
    const jsonLdTag = `<script id="sentinel-base-jsonld" type="application/ld+json">${serializeJsonLd(
      buildBaseGraphJsonLd(cleanOrigin),
    )}</script>`;
    output = replaceOrInjectTag(
      output,
      /<script\s+id="sentinel-base-jsonld"[^>]*>[\s\S]*?<\/script>/i,
      jsonLdTag,
    );
  } else {
    output = output.replace(
      /<script\s+id="sentinel-base-jsonld"[^>]*>[\s\S]*?<\/script>/i,
      '',
    );
  }

  return output;
}
