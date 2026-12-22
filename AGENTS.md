# Working on this website

A static [Astro](https://astro.build) site. The person you work with may not
write code: say what you changed in plain words, and show it.

Read [DESIGN.md](./DESIGN.md) before any change to the look. For a first version,
follow [skills/build-my-site](./skills/build-my-site/SKILL.md).

## Commands

| Command | What it does |
| :--- | :--- |
| `npm run dev` | The site at http://localhost:4321, refreshed as you edit |
| `npm test` | Types, build, then checks on every page. Run it before you say "done" |
| `npm run ready` | Lists every placeholder left, with file and line |
| `npm run preview` | The built site behind the Worker, as on Cloudflare |
| `npm run deploy` | Tests, checks for placeholders, then publishes on Cloudflare |

## Where things are

| Path | What it holds |
| :--- | :--- |
| `src/site.config.ts` | Name, address, email, menu, main button, moved pages |
| `src/styles/global.css` | Colours, font, sizes, corners: the tokens at the top |
| `src/pages/` | One file per page. `about.astro` is `/about` |
| `src/components/` | The sections a page is made of, and the header and footer |
| `src/content/services/`, `src/content/blog/` | One Markdown file per service, per post |
| `src/assets/` | Pictures. Astro resizes and compresses them |
| `public/` | Files served as they are: `favicon.svg`, `share.png` |
| `integrations/machine-files.ts` | Writes the Markdown twins, the sitemap and `llms.txt` after the build. In `npm run dev`, `/about.md` is made on request; `sitemap.xml` and `llms.txt` exist only after a build |
| `worker/index.ts` | Optional, Cloudflare only: headers and removed pages |

## Rules

1. **Never invent a fact.** No price, customer, quote, number, address or opening
   hour the person did not give you. Ask, or leave the "Here goes" text so that
   `npm run ready` still lists it. A `Quote` with no real quote is deleted.
2. **One `h1` per page**, then `h2`, then `h3`. Each page has its own title and
   its own description.
3. **Colours, fonts and corners come from the tokens** in `global.css`. Need a new
   value twice? Add a token. Check the result in light and in dark.
4. **A page is made of sections.** Reuse a component, or write a new one whose
   styles live in its own `<style>`. Delete the sections the person has nothing
   to say in: a short honest page beats a full empty one.
5. **Pictures go in `src/assets/`** and through `<Image>`, with an `alt` that says
   what they show. Never a remote address.
6. **Nothing from another company by default**: no remote font, script, map or
   tracker. If the person asks for one, tell them it sends visitors' data away,
   and update the legal page.
7. **The site stays static.** No adapter, no `prerender = false`. A contact form
   needs a service that receives it: ask which one before you add it.
8. **Renamed or removed a page?** Add it to `moved` or `gone` in
   `src/site.config.ts`, and update the links to it. The build writes `moved` to
   `dist/_redirects` too, so it works on Atelier201 without the Worker.
9. **No new dependency** without saying why the site needs it.

## Recipes

- **Add a page**: create `src/pages/<name>.astro` from `about.astro`, or
  `<name>.md` from `legal.md`. Link to it from somewhere. Sitemap, `llms.txt` and
  Markdown twin follow on their own.
- **Add a service or a post**: copy a file in `src/content/`. Its name is its
  address. A post with `draft: true` shows in `npm run dev` only.
- **Change the font**: install `@fontsource-variable/<font>`, then change the
  import in `global.css`, the `--font` token, the preload in
  `src/layouts/Base.astro`, and the fallback face in `global.css` (its name and
  its four numbers, measured as its comment says). A second font, for headings,
  gets the same three: a preload if the first screen shows it, a fallback face,
  and its name in the stack. Without them, the text draws in another font and
  jumps when the file arrives, on every first visit.
- **Write the site in another language**: `language` and `words` in
  `src/site.config.ts`, then the pages. One language per site.
- **Force light mode**: `color-scheme: light` in `global.css`, and delete the
  `prefers-color-scheme: dark` block under it.
- **Keep text out of a Markdown twin**: `data-markdown="skip"` on the element.

## Before you say it is done

Run `npm test`. Open the page at phone width and on a large screen, in light and
in dark. Look at it, and say what you saw.
