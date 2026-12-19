import { DISALLOW_ALL, isPublicHost, withNoindex } from '../src/lib/indexing.ts';
import { lifecycleFor } from '../src/lib/lifecycle.ts';
import { isDocument, markdownPathFor, pagePathFor, prefersMarkdown } from '../src/lib/negotiation.ts';
import { gone, moved, site } from '../src/site.config.ts';

/**
 * A small Cloudflare Worker in front of the static files. Optional: every other
 * host serves `dist/` as it is, and Atelier201 does this part itself.
 *
 * It does what a file cannot: answer a page address with Markdown when a coding
 * agent asks for it, name the page as the original of its twin, apply `moved`
 * and `gone`, and keep every address but yours out of search engines.
 */
interface Env {
  ASSETS: { fetch(request: Request | URL): Promise<Response> };
}

/* Joined as text: resolving `//host/page` as a URL would name another site as the original. */
const absolute = (path: string) => new URL(site.url).origin + path;

/**
 * The same request for another file: its method and its cache headers come along, so a HEAD and a
 * 304 work. The path is set, not resolved: `//host/page` resolved as a URL would leave the site.
 */
function forFile(request: Request, path: string): Request {
  const url = new URL(request.url);
  url.pathname = path;
  return new Request(url, request);
}

/** A file, or "you already have it": a 304 carries the same headers as the answer it stands for. */
const found = (response: Response) => response.ok || response.status === 304;

/** The headers say what the page's `<head>` says, for a client that reads no HTML. */
function annotate(response: Response, pagePath: string, asMarkdown: boolean): Response {
  const headers = new Headers(response.headers);
  headers.append('Link', `<${absolute('/llms.txt')}>; rel="llms-txt"`);
  headers.append('Link', `<${absolute(markdownPathFor(pagePath))}>; rel="alternate"; type="text/markdown"`);
  if (asMarkdown) {
    headers.set('Content-Type', 'text/markdown; charset=utf-8');
    headers.set('Access-Control-Allow-Origin', '*');
    /* The copy names the original. Never a `noindex` here: the two contradict each other. */
    headers.append('Link', `<${absolute(pagePath)}>; rel="canonical"`);
  }
  /* One address, two answers: caches must tell them apart. */
  headers.append('Vary', 'Accept');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  if (!isDocument(path)) return env.ASSETS.fetch(request);

  /* The origin is prepended as text: resolving `//host/` as a URL would leave the site. */
  if (path !== '/' && path.endsWith('/')) {
    const location = `${url.origin}${path.replace(/\/+$/, '') || '/'}${url.search}`;
    return new Response(null, { status: 301, headers: { Location: location } });
  }

  const lifecycle = lifecycleFor(path, moved, gone);
  if (lifecycle?.status === 410) return new Response('This page has been removed.\n', { status: 410 });
  if (lifecycle?.status === 301) {
    return new Response(null, { status: 301, headers: { Location: lifecycle.location + url.search } });
  }

  if (path.endsWith('.md')) {
    const twin = await env.ASSETS.fetch(request);
    return found(twin) ? annotate(twin, pagePathFor(path), true) : twin;
  }
  if (prefersMarkdown(request.headers.get('accept'))) {
    const twin = await env.ASSETS.fetch(forFile(request, markdownPathFor(path)));
    if (found(twin)) return annotate(twin, path, true);
  }
  const page = await env.ASSETS.fetch(request);
  return found(page) ? annotate(page, path, false) : page;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (isPublicHost(url.hostname, site.url)) return route(request, env);
    if (url.pathname === '/robots.txt') {
      return withNoindex(new Response(DISALLOW_ALL, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
    }
    return withNoindex(await route(request, env));
  },
};
