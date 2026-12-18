import { useEffect } from 'react';

export interface BreadcrumbSchemaItem {
  name: string;
  path: string;
}

export interface UsePageMetaOptions {
  keywords?: string;
  canonicalPath?: string;
  noIndex?: boolean;
  ogType?: 'website' | 'article';
  breadcrumbs?: BreadcrumbSchemaItem[];
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

const DEFAULT_OG_IMAGE_PATH = '/og-sentinel-guardops.jpg';
const DEFAULT_OG_IMAGE_ALT =
  'Sentinel GuardOps security operations command room with live dispatch and perimeter monitoring';

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function buildBreadcrumbSchema(
  origin: string,
  items: BreadcrumbSchemaItem[],
): Record<string, unknown> {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${item.path}`,
    })),
  };
}

export function usePageMeta(
  title: string,
  description: string,
  options: UsePageMetaOptions = {},
): void {
  const serializedOptions = JSON.stringify({
    keywords: options.keywords ?? '',
    canonicalPath: options.canonicalPath ?? '',
    noIndex: Boolean(options.noIndex),
    ogType: options.ogType ?? 'website',
    breadcrumbs: options.breadcrumbs ?? null,
    structuredData: options.structuredData ?? null,
  });

  useEffect(() => {
    const parsed = JSON.parse(serializedOptions) as {
      keywords: string;
      canonicalPath: string;
      noIndex: boolean;
      ogType: 'website' | 'article';
      breadcrumbs: BreadcrumbSchemaItem[] | null;
      structuredData: Record<string, unknown> | Record<string, unknown>[] | null;
    };

    const origin = window.location.origin;
    const rawPath = parsed.canonicalPath || window.location.pathname || '/';
    const normalizedPath =
      rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;
    const canonicalUrl =
      normalizedPath === '/' ? `${origin}/` : `${origin}${normalizedPath}`;
    const ogImageUrl = `${origin}${DEFAULT_OG_IMAGE_PATH}`;

    document.title = title;

    upsertMeta('name', 'description', description);
    if (parsed.keywords) {
      upsertMeta('name', 'keywords', parsed.keywords);
    }
    upsertMeta(
      'name',
      'robots',
      parsed.noIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    );
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:type', parsed.ogType);
    upsertMeta('property', 'og:site_name', 'Sentinel GuardOps');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImageUrl);
    upsertMeta('property', 'og:image:alt', DEFAULT_OG_IMAGE_ALT);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImageUrl);
    upsertMeta('name', 'twitter:image:alt', DEFAULT_OG_IMAGE_ALT);

    const existingRouteJsonLd = document.getElementById('sentinel-route-jsonld');
    if (parsed.noIndex) {
      existingRouteJsonLd?.remove();
      return;
    }

    const graphNodes: Record<string, unknown>[] = [];
    if (parsed.breadcrumbs && parsed.breadcrumbs.length > 0) {
      graphNodes.push(buildBreadcrumbSchema(origin, parsed.breadcrumbs));
    }
    if (parsed.structuredData) {
      if (Array.isArray(parsed.structuredData)) {
        graphNodes.push(...parsed.structuredData);
      } else {
        graphNodes.push(parsed.structuredData);
      }
    }

    if (graphNodes.length > 0) {
      const script = existingRouteJsonLd ?? document.createElement('script');
      script.id = 'sentinel-route-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graphNodes,
      });
      if (!existingRouteJsonLd) {
        document.head.appendChild(script);
      }
    } else {
      existingRouteJsonLd?.remove();
    }
  }, [title, description, serializedOptions]);
}
