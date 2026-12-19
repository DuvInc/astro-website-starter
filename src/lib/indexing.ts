/**
 * Which addresses search engines may index: yours, and nothing else.
 *
 * A preview address serves the same build. While `url` is still example.com no
 * address matches, so a half-finished site stays out of Google on its own.
 * No imports, so the tests run it without a build.
 */
export function isPublicHost(hostname: string, siteUrl: string): boolean {
  const bare = (host: string) => host.toLowerCase().replace(/^www\./, '');
  return bare(hostname) === bare(new URL(siteUrl).hostname);
}

export const DISALLOW_ALL = 'User-agent: *\nDisallow: /\n';

export function withNoindex(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
