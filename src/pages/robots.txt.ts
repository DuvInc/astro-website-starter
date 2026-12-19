import type { APIContext } from 'astro';

/**
 * Everyone may read everything, AI crawlers included.
 *
 * To refuse one, add a group: `User-agent: GPTBot`, then `Disallow: /`. Do not
 * block the `.md` files: they are written for crawlers, and each one names its
 * page as the original.
 */
export const GET = ({ site }: APIContext) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
