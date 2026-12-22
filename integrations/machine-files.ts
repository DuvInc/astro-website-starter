/**
 * The files people never open: a Markdown twin per page, `sitemap.xml`,
 * `llms.txt` and `llms-full.txt`.
 *
 * All of them are written from the built HTML, once the build is done. So a new
 * page needs nothing here: create it, build, and it is in all four. During
 * `npm run dev`, `/about.md` is made on request from the page `/about`, with the
 * same code, so a twin can be checked before any build.
 *
 * A twin is the page's `<main>` as Markdown. Left out: scripts, forms, icons,
 * decorative images (empty `alt`), anything hidden, and anything you mark with
 * `data-markdown="skip"`. A `noindex` page gets a twin, and stays out of the
 * sitemap and of `llms.txt`.
 *
 * If your pages are written in Markdown rather than assembled from sections,
 * publish the source instead: https://github.com/DuvInc/astro-md-twins
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { AstroIntegration } from 'astro';
import type { Element, Nodes, Root } from 'hast';
import { fromHtml } from 'hast-util-from-html';
import { toMdast } from 'hast-util-to-mdast';
import { toString } from 'hast-util-to-string';
import { gfmToMarkdown } from 'mdast-util-gfm';
import { toMarkdown } from 'mdast-util-to-markdown';

import { redirectsFile } from '../src/lib/lifecycle';
import { markdownPathFor, pagePathFor } from '../src/lib/negotiation';
import { gone, moved, site as identity } from '../src/site.config';

const DROP = new Set([
  'script', 'style', 'noscript', 'template', 'svg', 'canvas', 'iframe', 'video', 'audio',
  'form', 'button', 'input', 'select', 'textarea', 'label', 'dialog',
]);
const INLINE = new Set(['strong', 'em', 'b', 'i', 'u', 's', 'code', 'sup', 'sub', 'mark', 'small', 'span']);
const KEEP_EMPTY = new Set(['img', 'br', 'hr', 'td', 'th']);

const isElement = (node: Nodes): node is Element => node.type === 'element';

function find(node: Nodes, test: (el: Element) => boolean): Element | undefined {
  if (isElement(node) && test(node)) return node;
  if (!('children' in node)) return undefined;
  for (const child of node.children) {
    const hit = find(child as Nodes, test);
    if (hit) return hit;
  }
  return undefined;
}

const dropped = ({ tagName, properties: p }: Element): boolean =>
  DROP.has(tagName) ||
  String(p.ariaHidden) === 'true' ||
  p.hidden != null ||
  p.dataMarkdown === 'skip' ||
  (tagName === 'img' && !String(p.alt ?? '').trim());

/** The language of a code block: Astro writes it on the `<pre>`, Markdown reads it on the `<code>`. */
function nameLanguage(el: Element): void {
  const language = el.properties.dataLanguage;
  const code = el.children.find(child => child.type === 'element' && child.tagName === 'code') as Element | undefined;
  if (code && typeof language === 'string') code.properties.className = [`language-${language}`];
}

/** Remove what is not text, and make links absolute: a twin is read away from the site. */
function clean(node: Element | Root, origin: string): void {
  node.children = node.children.filter(
    child => child.type !== 'comment' && !(isElement(child as Nodes) && dropped(child as Element)),
  ) as typeof node.children;

  for (const child of node.children) {
    if (!isElement(child as Nodes)) continue;
    const el = child as Element;
    if (el.tagName === 'pre') nameLanguage(el);
    for (const name of ['href', 'src'] as const) {
      const value = el.properties[name];
      if (typeof value === 'string' && /^\/(?!\/)/.test(value)) el.properties[name] = new URL(value, origin).href;
    }
    clean(el, origin);
  }

  /* Blocks that CSS keeps apart would read as one word without the stylesheet. */
  node.children = node.children.flatMap((child, index) => {
    const previous = node.children[index - 1] as Nodes | undefined;
    const flush =
      previous && isElement(previous) && isElement(child as Nodes) &&
      !INLINE.has(previous.tagName) && !INLINE.has((child as Element).tagName);
    return flush ? [{ type: 'text' as const, value: ' ' }, child] : [child];
  }) as typeof node.children;

  node.children = node.children.filter(
    child =>
      !(isElement(child as Nodes) && !KEEP_EMPTY.has((child as Element).tagName) &&
        !find(child as Nodes, el => KEEP_EMPTY.has(el.tagName)) && !toString(child as Nodes).trim()),
  ) as typeof node.children;
}

export interface Page {
  path: string;
  title: string;
  description: string;
  updated?: string;
  indexable: boolean;
  markdown: string;
}

/** One built page, read. Undefined when it has no `<main>` or no canonical. */
export function readPage(html: string, origin: string): Page | undefined {
  const root = fromHtml(html);
  const main = find(root, el => el.tagName === 'main');
  const canonical = find(root, el => el.tagName === 'link' && String(el.properties.rel) === 'canonical')?.properties.href;
  if (!main || typeof canonical !== 'string') return undefined;

  const meta = (name: string) => {
    const el = find(root, e => e.tagName === 'meta' && (e.properties.name === name || e.properties.property === name));
    return typeof el?.properties.content === 'string' ? el.properties.content : undefined;
  };
  const language = find(root, el => el.tagName === 'html')?.properties.lang;
  const titleTag = find(root, el => el.tagName === 'title');
  /* The share title: the page's own, without the site's name after it. */
  const title = meta('og:title') ?? (titleTag ? toString(titleTag).trim() : '');
  const description = meta('description') ?? '';
  const updated = (meta('article:modified_time') ?? meta('article:published_time'))?.slice(0, 10);

  clean(main, origin);
  const body = toMarkdown(toMdast(main) as never, { extensions: [gfmToMarkdown()], bullet: '-' })
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    /* Decoded: `/à-propos` is the file `à-propos.html`, not `%C3%A0-propos.html`. */
    path: decodeURIComponent(new URL(canonical).pathname),
    title,
    description,
    updated,
    indexable: !/noindex/i.test(meta('robots') ?? ''),
    /* JSON strings are valid YAML strings, so a title can hold any character. */
    markdown: [
      '---',
      `title: ${JSON.stringify(title)}`,
      `description: ${JSON.stringify(description)}`,
      `canonical: ${canonical}`,
      `language: ${language ?? identity.language}`,
      ...(updated ? [`updated: ${updated}`] : []),
      '---',
      '',
      body,
      '',
    ].join('\n'),
  };
}

async function* htmlFiles(dir: string): AsyncGenerator<string> {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(full);
    else if (entry.name.endsWith('.html') && entry.name !== '404.html') yield full;
  }
}

const xml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function sitemap(pages: Page[], origin: string): string {
  const entries = pages.map(page => {
    const lastmod = page.updated ? `<lastmod>${page.updated}</lastmod>` : '';
    return `  <url><loc>${xml(new URL(page.path, origin).href)}</loc>${lastmod}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
}

/** An index of the site: its top pages first, then one group per folder. */
export function llms(pages: Page[], origin: string): string {
  const groups = new Map<string, Page[]>();
  for (const page of pages) {
    const [folder, ...rest] = page.path.split('/').filter(Boolean);
    const name = rest.length ? folder[0].toUpperCase() + folder.slice(1).replace(/-/g, ' ') : 'Pages';
    groups.set(name, [...(groups.get(name) ?? []), page]);
  }
  const line = (page: Page) =>
    `- [${page.title}](${new URL(markdownPathFor(page.path), origin).href}): ${page.description}`;
  const ordered = [...groups].sort(([a], [b]) => Number(b === 'Pages') - Number(a === 'Pages') || a.localeCompare(b));
  return [
    `# ${identity.name}`,
    '',
    `> ${identity.description}`,
    '',
    'Every page is available as Markdown: add `.md` to its address.',
    ...ordered.flatMap(([name, list]) => ['', `## ${name}`, '', ...list.map(line)]),
    '',
  ].join('\n');
}

/** Marks the dev server's own requests, so they reach Astro and not this step again. */
const DEV_PASS = 'x-markdown-twins-dev';

export default function machineFiles(): AstroIntegration {
  let origin: string = identity.url;
  return {
    name: 'machine-files',
    hooks: {
      'astro:config:done': ({ config }) => {
        origin = config.site ?? origin;
      },
      'astro:server:setup': ({ server, logger }) => {
        server.middlewares.use(async (req, res, next) => {
          const pathname = new URL(req.url ?? '/', 'http://dev').pathname;
          const read = req.method === 'GET' || req.method === 'HEAD';
          if (!read || !pathname.endsWith('.md') || req.headers[DEV_PASS]) return next();
          try {
            const base = server.resolvedUrls?.local[0] ?? server.resolvedUrls?.network[0];
            if (!base) return next();
            /* The dev server renders the page; the twin is read from it exactly as from a built file.
               No redirect followed: a page that moved has no twin at this address. */
            const response = await fetch(new URL(pagePathFor(pathname), base), {
              headers: { [DEV_PASS]: '1' },
              redirect: 'manual',
            });
            const page = response.status === 200 ? readPage(await response.text(), origin) : undefined;
            /* Only the page's own twin: its canonical must lead back to this address. */
            if (page && markdownPathFor(page.path) === decodeURIComponent(pathname)) {
              res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
              return res.end(req.method === 'HEAD' ? undefined : page.markdown);
            }
          } catch (error) {
            logger.warn(`No Markdown twin for ${pathname}: ${(error as Error).message}`);
          }
          next();
        });
      },
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const pages: Page[] = [];
        for await (const file of htmlFiles(root)) {
          const page = readPage(await readFile(file, 'utf8'), origin);
          if (!page) continue;
          await writeFile(path.join(root, markdownPathFor(page.path)), page.markdown);
          pages.push(page);
        }
        pages.sort((a, b) => a.path.localeCompare(b.path));
        const listed = pages.filter(page => page.indexable);
        await writeFile(path.join(root, 'sitemap.xml'), sitemap(listed, origin));
        await writeFile(path.join(root, 'llms.txt'), llms(listed, origin));
        await writeFile(path.join(root, 'llms-full.txt'), listed.map(page => page.markdown).join('\n\n'));
        const redirects = path.join(root, '_redirects');
        const own = await readFile(redirects, 'utf8').catch(() => '');
        const rules = redirectsFile(moved, gone, own);
        if (rules) await writeFile(redirects, rules);
        logger.info(`${pages.length} Markdown twins, sitemap.xml, llms.txt and llms-full.txt written`);
      },
    },
  };
}
