# astro-website-starter

![astro-website-starter: a dithered banner with the project name and its one-line summary](docs/hero.png)

**A plain website, ready to become yours.** Black and white, one typeface, and
"Here goes your title" where your words will be. You bring what you know about
your business; your coding agent does the rest.

What takes longest to get right is already in: search engines, share images,
fast pictures, and a Markdown copy of every page for AI assistants. What makes a
site yours is left open on purpose: the words, the photos, the look.

![Steps, a quote and questions on a large screen in light mode, and on a phone in dark mode](docs/home.png)

## Start

1. Click **Use this template** on GitHub, or clone the repository. You need
   [Node](https://nodejs.org) 22.23.4 or newer.
2. Open the folder in your coding agent (Claude Code, Codex, Cursor) and paste:

```text
Build my website from this starter. Read AGENTS.md, then follow
skills/build-my-site/SKILL.md step by step. Start with the questions.
```

The agent asks about your business, agrees on a plan with you, writes the design
brief, then the pages. By hand, it is `npm install`, then `npm run dev`.

## What is in it

| | |
| :--- | :--- |
| Pages | Home, services, one page per service, about, blog, contact, legal, 404 |
| Sections | Hero, features, picture and text, steps, quote, questions, call to action |
| Search | Titles, descriptions, canonicals, breadcrumbs, structured data, sitemap, robots.txt |
| Sharing | A share image per page, RSS for the blog |
| AI assistants | `/about.md` for `/about`, on every page, plus `llms.txt` |
| Pictures | Resized and compressed for each screen, with their place kept while they load |
| Light and dark | Follows the visitor's device |
| Privacy | No cookie, no tracker, nothing loaded from another company |

The home page sends no JavaScript at all. Inter is served by your own site.

Add a page and it joins the sitemap, `llms.txt` and the Markdown copies on its
own: all of them are read from the built pages, not from a list.

## Two commands that keep you honest

```bash
npm test         # builds the site, then checks every page
npm run ready    # lists every placeholder left, with file and line
```

`npm test` fails on a dead link, a missing title or description, two `h1`, a
picture without `alt`, a page without its Markdown copy, or a file loaded from
another company.

## Publish

Show it before you publish it: both ways below give you a preview address first.

### On Atelier201

[Atelier201](https://atelier201.com) hosts Astro sites, and lets you change a
text or a photo on the page itself, without your coding agent. It is a paid
product, with a free start, and I make it. Open your agent in this folder and
paste:

```text
Host this Astro site on Atelier201. Read https://atelier201.com/agent.md and
connect my account. Create the site with `atelier201 sites create "My site" --link`.
Run `npm test`, then send this folder with `atelier201 site push --build --wait`.
Create a preview link and show it to me. Do not publish before I say yes.
```

### On Cloudflare

Free for a small site. You need a Cloudflare account.

1. Set `name` in `wrangler.jsonc`, then run
   `npm run build && npx wrangler deploy`. You get an address ending in
   `workers.dev`. Search engines are kept out of it.
2. Set your real address in `url`, in `src/site.config.ts`, and connect your
   domain to the Worker in the Cloudflare dashboard.
3. From then on, run `npm run deploy`. It refuses to publish while a test fails
   or a placeholder is left.

### Anywhere else

`npm run build` writes plain files in `dist/`. Netlify, Vercel, GitHub Pages or
your own server can serve them. You lose only what the Worker adds: Markdown on
the page address itself, the "gone for good" answer of `gone`, and previews kept
out of search engines. Pages in `moved` still redirect on a host that reads
`_redirects` (Atelier201, Netlify, Cloudflare): the build writes that file.

## Launch checklist

- [ ] `npm test` and `npm run ready` both pass
- [ ] Every page read aloud, and seen on a real phone
- [ ] `public/share.png` and `public/favicon.svg` are yours
- [ ] The legal page says who you are, who hosts you and what you collect
- [ ] Old addresses that changed are in `moved`, in `src/site.config.ts`
- [ ] The domain opens with `https`, with and without `www`
- [ ] The site is added to [Google Search Console](https://search.google.com/search-console), with its sitemap
- [ ] A friend who knows nothing about your work can say what you do after ten seconds

## How it works

```text
src/site.config.ts        who you are: name, address, email, menu
src/styles/global.css     the look: colours, font, corners
src/components/           the sections
src/pages/                one file per page
src/content/              services and posts, in Markdown
        │
        │  astro build
        ▼
dist/about.html           what a person reads
        │
        │  integrations/machine-files.ts reads the built page
        ▼
dist/about.md             what an AI assistant reads
dist/sitemap.xml, llms.txt, llms-full.txt
```

The Markdown copy is made from the page, because pages here are assembled from
sections. If yours are written in Markdown, publishing the source is better:
[astro-md-twins](https://github.com/DuvInc/astro-md-twins) does that, and explains
the headers, the crawlers and what they really fetch.

## What this is not

- **Not a theme.** It looks plain because the look is your job. If you publish it
  in black and white with Inter, you skipped a step.
- **Not a CMS.** You edit files, or ask your agent to.
- **Not multilingual.** See [astro-ai-i18n](https://github.com/DuvInc/astro-ai-i18n).
- **No contact form.** A form needs a service that receives it. The contact page
  gives an email address until you choose one.
- **No promise of rankings.** It removes technical reasons to be ignored. The
  words do the rest.

## Make it yours

`SECURITY.md`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/`,
`.github/` and this README describe the starter, not your site. Delete or rewrite
them. Keep `LICENSE` if your repository is public.

## Status and licence

One person maintains it, on a best-effort basis. MIT: use it for yourself or for
clients. See [LICENSE](./LICENSE), [CONTRIBUTING.md](./CONTRIBUTING.md) and
[SECURITY.md](./SECURITY.md). [AGENTS.md](./AGENTS.md) is the manual for coding
agents.

<!-- products:start -->
## From the same maker

I also make these products. They are paid, and nothing in this repository needs them.

| | | |
| :--- | :--- | :--- |
| <img src="docs/products/atelier201.svg" width="28" height="28" alt=""> | [Atelier201](https://atelier201.com) | Hosts Astro sites. Their owners edit them on the page or by asking an assistant. |
| <img src="docs/products/crawl82.svg" width="28" height="28" alt=""> | [Crawl82](https://crawl82.com) | SEO and AI search for your coding agent: site audits, Search Console, live results. |
| <img src="docs/products/lookio.svg" width="28" height="28" alt=""> | [Lookio](https://lookio.app) | Answers questions from your documents, with the source: widget, API and MCP. |
| <img src="docs/products/ai-glot.svg" width="28" height="28" alt=""> | [AI Glot](https://ai-glot.com) | Translates whole files and keeps their structure: JSON, CSV, Markdown, subtitles. |
<!-- products:end -->
