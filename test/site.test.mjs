/**
 * What must be true of every page, checked on the built site. None of it shows
 * in a browser. When you add a page, it is covered: there is no list to update.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { gone, moved } from '../src/site.config.ts';

const dist = path.resolve(import.meta.dirname, '../dist');
const files = readdirSync(dist, { recursive: true }).map(file => `/${String(file).split(path.sep).join('/')}`);
const read = file => readFileSync(path.join(dist, file), 'utf8');
const addressOf = file => file.replace(/\.html$/, '').replace(/\/index$/, '') || '/';
const twinOf = address => (address === '/' ? '/index.md' : `${address}.md`);

const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? [];
const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1];
const meta = (html, name) =>
  tags(html, 'meta').filter(tag => [attribute(tag, 'name'), attribute(tag, 'property')].includes(name)).map(tag => attribute(tag, 'content'))[0];
const canonicalOf = html => tags(html, 'link').filter(tag => attribute(tag, 'rel') === 'canonical').map(tag => attribute(tag, 'href'))[0];

const all = files.filter(file => file.endsWith('.html')).map(file => ({ file, address: addressOf(file), html: read(file) }));
const pages = all.filter(page => page.file !== '/404.html');
const origin = new URL(canonicalOf(pages.find(page => page.address === '/').html)).origin;

test('every page has one h1, a title, a description, a canonical and a language', () => {
  for (const { file, address, html } of pages) {
    assert.equal(tags(html, 'h1').length, 1, `${file}: exactly one h1`);
    assert.match(html, /<title>[^<]+<\/title>/, `${file}: title`);
    assert.ok(meta(html, 'description'), `${file}: description`);
    assert.ok(attribute(tags(html, 'html')[0], 'lang'), `${file}: lang`);
    assert.equal(canonicalOf(html), new URL(address, origin).href, `${file}: canonical`);
  }
});

test('no two pages share a title', () => {
  const titles = pages.map(({ html }) => html.match(/<title>([^<]*)/)[1]);
  assert.deepEqual(titles.filter((title, index) => titles.indexOf(title) !== index), []);
});

test('headings never skip a level', () => {
  for (const { file, html } of all) {
    let previous = 0;
    for (const [, level] of html.matchAll(/<h([1-6])\b/g)) {
      assert.ok(Number(level) <= previous + 1, `${file}: h${level} comes after h${previous}`);
      previous = Number(level);
    }
  }
});

test('every link and file inside the site exists', () => {
  for (const { file, html } of all) {
    const urls = ['a', 'link', 'img', 'script', 'source'].flatMap(name => tags(html, name)).flatMap(tag => [attribute(tag, 'href'), attribute(tag, 'src')]);
    for (const url of [...urls, meta(html, 'og:image')].filter(Boolean)) {
      const target = new URL(url.replace(/&#38;|&amp;/g, '&'), `${origin}${addressOf(file)}`);
      if (target.origin !== origin) continue;
      const pathname = decodeURIComponent(target.pathname);
      const found = [pathname, `${pathname}.html`, `${pathname}/index.html`].some(
        name => files.includes(name) && /\.\w+$/.test(name),
      );
      assert.ok(pathname === '/' || found, `${file} links to ${target.pathname}, which does not exist`);
      if (target.pathname !== '/') assert.ok(!target.pathname.endsWith('/'), `${file}: ${target.pathname} ends with a slash`);
    }
  }
});

test('every image says what it shows and keeps its place while it loads', () => {
  for (const { file, html } of all) {
    for (const tag of tags(html, 'img')) {
      assert.match(tag, /\salt(=|\s|>)/, `${file}: ${tag} has no alt`);
      assert.ok(attribute(tag, 'width') && attribute(tag, 'height'), `${file}: ${tag} has no width and height`);
    }
  }
});

test('nothing loads from another company', () => {
  for (const { file, html } of all) {
    for (const tag of [...tags(html, 'script'), ...tags(html, 'img'), ...tags(html, 'iframe')]) {
      const src = attribute(tag, 'src');
      if (src) assert.equal(new URL(src, origin).origin, origin, `${file} loads ${src}. If you want it, say so on the legal page and allow it here.`);
    }
    for (const tag of tags(html, 'link').filter(link => /stylesheet|preload|preconnect/.test(attribute(link, 'rel') ?? ''))) {
      assert.equal(new URL(attribute(tag, 'href'), origin).origin, origin, `${file}: ${tag}`);
    }
  }
});

test('every page has a Markdown twin that names it as the original', () => {
  for (const { file, address, html } of pages) {
    const twin = twinOf(address);
    assert.ok(files.includes(twin), `${file}: no ${twin}`);
    const markdown = read(twin);
    assert.match(markdown, /^---\ntitle: ".+"\ndescription: ".+"\ncanonical: \S+\nlanguage: \S+\n/, twin);
    assert.ok(markdown.includes(`\ncanonical: ${canonicalOf(html)}\n`), `${twin}: canonical`);
    const body = markdown.split('\n---\n')[1].replace(/```[\s\S]*?```|`[^`\n]*`/g, '');
    assert.match(body, /^# /m, `${twin}: the page title is missing`);
    assert.doesNotMatch(body, /\]\(\/(?!\/)/, `${twin}: a link without its domain`);
    assert.doesNotMatch(body, /<[a-z][^>]*class=/i, `${twin}: HTML left in the text`);
    assert.ok(tags(html, 'link').some(tag => attribute(tag, 'type') === 'text/markdown' && attribute(tag, 'href') === new URL(twin, origin).href), `${file} does not announce ${twin}`);
  }
});

test('the sitemap and llms.txt list every public page, and no twin reaches the sitemap', () => {
  const listed = [...read('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]).sort();
  const visible = pages.filter(({ html }) => !/noindex/.test(meta(html, 'robots') ?? ''));
  assert.deepEqual(listed, visible.map(({ html }) => canonicalOf(html)).sort());
  for (const { address } of visible) assert.ok(read('/llms.txt').includes(`(${new URL(twinOf(address), origin).href})`), `llms.txt: ${address}`);
  assert.ok(read('/robots.txt').includes(`Sitemap: ${origin}/sitemap.xml`));
});

test('structured data parses, and every inner page has its breadcrumb', () => {
  for (const { file, address, html } of pages) {
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(json, `${file}: no structured data`);
    const types = JSON.parse(json)['@graph'].map(node => node['@type']);
    assert.ok(types.includes(address === '/' ? 'WebSite' : 'BreadcrumbList'), `${file}: ${types}`);
  }
});

test('the 404 page stays out of search engines', () => {
  assert.ok(existsSync(path.join(dist, '404.html')));
  const html = read('/404.html');
  assert.equal(meta(html, 'robots'), 'noindex');
  assert.equal(canonicalOf(html), undefined);
});

test('a moved page leads to a real one, and a page still built is neither moved nor gone', () => {
  const built = pages.map(page => page.address);
  for (const [from, to] of Object.entries(moved)) {
    assert.ok(!built.includes(from), `moved: ${from} is still a page`);
    assert.ok(built.includes(to), `moved: ${from} leads to ${to}, which is not a page`);
  }
  for (const address of gone) assert.ok(!built.includes(address), `gone: ${address} is still a page`);
});
