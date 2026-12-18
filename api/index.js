import { getVercelApp } from '../dist-server/index.mjs';

export default async function handler(req, res) {
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const rewrittenPath = parsed.searchParams.get('__vpath');
      if (rewrittenPath) {
        parsed.searchParams.delete('__vpath');
        const remainingQuery = parsed.searchParams.toString();
        const normalizedPath = rewrittenPath.startsWith('/') ? rewrittenPath : `/${rewrittenPath}`;
        req.url = remainingQuery ? `${normalizedPath}?${remainingQuery}` : normalizedPath;
      }
    } catch {
      // keep original req.url if URL parsing fails
    }
  }

  const app = await getVercelApp();
  return app(req, res);
}
