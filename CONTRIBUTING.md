# Contributing

Thanks for looking. One person maintains this, on a best-effort basis. Open an
issue before a large change; a small fix is always welcome.

```bash
npm install
npm run dev     # http://localhost:4321
npm test        # types, build, then every check on every page
```

Node 22.23.4 or newer. `npm test` needs no key and no account.

## Sign your commits off

`git commit -s` adds a `Signed-off-by` line. It certifies that you may submit the
patch under the MIT licence ([Developer Certificate of Origin](https://developercertificate.org)).

## What gets merged

- **It stays plain.** This is a base to design from. A change that gives it a
  style of its own makes it worse at that.
- **It stays small.** Every file is one a beginner may open. A new dependency or a
  new option needs a reason that holds for most sites.
- **A new page needs no registration.** Sitemap, `llms.txt` and twins are read
  from the build. Keep it that way.
- **Placeholder copy starts with "Here goes"**, so that `npm run ready` finds it.
- **No em dashes**, in code, docs or copy.

A change to the dependencies keeps versions as ranges that accept Astro 7.4.13:
Atelier201 builds with its own prepared list of packages.

`node scripts/make-placeholders.mjs` draws the grey pictures and `share.png`. If
`share.png` changes, update its hash in `scripts/ready.mjs`.

Security issues go to [SECURITY.md](./SECURITY.md), not to a public issue.
