/** The Worker, run in Node against fake files: the headers no browser shows. */
import assert from 'node:assert/strict';
import test from 'node:test';

import { isPublicHost } from '../src/lib/indexing.ts';
import { lifecycleFor, redirectsFile } from '../src/lib/lifecycle.ts';
import { prefersMarkdown } from '../src/lib/negotiation.ts';
import { site } from '../src/site.config.ts';
import worker from '../worker/index.ts';

/* As the Worker writes it: without a trailing slash, accents encoded. */
const origin = new URL(site.url).origin;
const files = { '/': 'home', '/index.md': '# Home', '/about': 'about', '/about.md': '# About', '/no-twin': 'page', '/robots.txt': 'Allow: /' };
const env = {
  ASSETS: {
    async fetch(request) {
      const { pathname } = new URL(request instanceof Request ? request.url : request);
      return pathname in files
        ? new Response(files[pathname], { headers: { 'Content-Type': pathname.endsWith('.md') ? 'text/markdown' : 'text/html' } })
        : new Response('not found', { status: 404 });
    },
  },
};
const get = (path, headers = {}, host = origin) => worker.fetch(new Request(host + path, { headers }), env);
const agent = { Accept: 'text/markdown, text/html;q=0.5' };
const preview = 'https://preview.example.net';

test('a browser gets the page, which names its twin', async () => {
  const response = await get('/about', { Accept: 'text/html,*/*;q=0.8' });
  assert.equal(await response.text(), 'about');
  assert.equal(response.headers.get('vary'), 'Accept');
  assert.ok(response.headers.get('link').includes(`<${origin}/about.md>; rel="alternate"`));
  assert.equal(response.headers.get('x-robots-tag'), null);
});

test('an agent gets the twin, which names the page, at both addresses', async () => {
  for (const [path, headers] of [['/about.md', {}], ['/about', agent]]) {
    const response = await get(path, headers);
    assert.equal(await response.text(), '# About');
    assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
    assert.ok(response.headers.get('link').includes(`<${origin}/about>; rel="canonical"`));
  }
  assert.equal(await (await get('/', agent)).text(), '# Home');
  assert.equal(await (await get('/no-twin', agent)).text(), 'page');
});

test('Markdown is served only to a client that prefers it', () => {
  assert.equal(prefersMarkdown('text/html, text/markdown;q=0.1'), false);
  assert.equal(prefersMarkdown('*/*'), false);
  assert.equal(prefersMarkdown(null), false);
  assert.equal(prefersMarkdown('text/markdown'), true);
});

test('a trailing slash redirects for good, and never off the site', async () => {
  const response = await get('/about/?a=1');
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), `${origin}/about?a=1`);
  assert.equal(new URL((await get('//evil.example/')).headers.get('location')).origin, origin);
});

test('a moved page redirects without the Worker too, your own rules first, a removed one never', () => {
  assert.equal(redirectsFile({ '/old': '/new', '/start': '/', '/removed': '/new' }, ['/removed']), '/old /new 301\n/old.md /new.md 301\n/start / 301\n/start.md /index.md 301\n');
  assert.equal(redirectsFile({ '/old': '/new' }, [], '/shop/* /services 302\n\n'), '/shop/* /services 302\n/old /new 301\n/old.md /new.md 301\n');
  assert.equal(redirectsFile({}, []), '');
});

test('a moved page and its twin redirect, a removed one says so', () => {
  const moved = { '/old': '/new' };
  assert.deepEqual(lifecycleFor('/old', moved, []), { status: 301, location: '/new' });
  assert.deepEqual(lifecycleFor('/old.md', moved, []), { status: 301, location: '/new.md' });
  assert.deepEqual(lifecycleFor('/removed', {}, ['/removed']), { status: 410 });
  assert.equal(lifecycleFor('/about', moved, []), null);
});

test('only your own address is open to search engines', async () => {
  assert.equal(isPublicHost('www.mysite.com', 'https://mysite.com'), true);
  assert.equal(isPublicHost('my-website.me.workers.dev', 'https://mysite.com'), false);
  assert.equal((await get('/about', {}, preview)).headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.match(await (await get('/robots.txt', {}, preview)).text(), /Disallow: \//);
  assert.match(await (await get('/robots.txt')).text(), /Allow/);
});

test('a path that starts with // never names another site', async () => {
  for (const path of ['//evil.example/about', '//evil.example/about.md']) {
    const response = await get(path, agent);
    assert.doesNotMatch(response.headers.get('link') ?? '', /<https?:\/\/evil/);
  }
});

test('a HEAD sends no body, and a 304 keeps the headers', async () => {
  const asked = [];
  const cached = { ASSETS: { async fetch(request) { asked.push(request); return new Response(null, { status: 304 }); } } };
  for (const accept of ['text/html', 'text/markdown']) {
    const request = new Request(`${origin}/about`, { method: 'HEAD', headers: { Accept: accept, 'If-None-Match': '"x"' } });
    const response = await worker.fetch(request, cached);
    assert.equal(response.status, 304);
    assert.equal(response.headers.get('vary'), 'Accept');
  }
  for (const request of asked) {
    assert.equal(request.method, 'HEAD');
    assert.equal(request.headers.get('if-none-match'), '"x"');
  }
});
