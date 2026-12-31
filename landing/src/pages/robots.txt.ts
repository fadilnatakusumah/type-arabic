import type { APIRoute } from 'astro';

/**
 * Generated rather than static so the sitemap URL follows `site` and `base`.
 * A hardcoded public/robots.txt would point at the wrong host on a custom
 * domain.
 */
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL;
  const sitemap = new URL(`${base}sitemap.xml`, site ?? 'https://typearabic.app').href;

  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
