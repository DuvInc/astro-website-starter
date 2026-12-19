---
name: build-my-site
description: Turn this starter into a real website with its owner - interview, design brief, words, look, checks, publication. Use for the first version of the site, or to redo it.
---

# Build my site

Go one step at a time. Each step ends with something the person can see or read.
Read `AGENTS.md` first: its rules apply here.

## 1. Ask

Ask in one message, and accept short answers:

1. What do you do, for whom, and where?
2. What should a visitor do on the site: call, write, book, buy?
3. What do people ask you before they say yes?
4. Which services or products deserve their own page?
5. What proof do you have: photos, customers, numbers, years?
6. Which site do you like, and what do you like in it?
7. Do you have a name, a domain, a logo, colours?

If they have an old site or a document, read it before you ask. Do not ask what
it already says.

## 2. Agree on the plan

Write back: the pages, the sections of the home page in order, and the sentence
for the `h1`. Keep only the sections they have something to say in. Wait for a
yes.

## 3. Write the brief

Fill in `DESIGN.md` from their answers, with one detail that is theirs alone.
Then change the tokens in `src/styles/global.css`: colours, font, corners.

## 4. Write the words

Start with `src/site.config.ts`, then the home page, then one file per service.
Use the words of their customers, not the words of the trade. Facts come from
them and only from them. Read each page aloud: cut what you would not say.

## 5. Put the pictures in

Real photos, in `src/assets/`. Make `public/share.png` (1200 by 630) and
`public/favicon.svg` theirs. No photo yet? Use a layout without one, rather than
the grey placeholder.

## 6. Look

Run `npm run dev`, open every page at phone width and on a large screen, in light
and in dark. Fix what is off before you show it. Then show it, and ask what they
would change first.

## 7. Check and publish

1. `npm test`, then `npm run ready` until nothing is left.
2. Go through the launch checklist in `README.md`.
3. Publish with the method they chose in `README.md`. Show a preview address
   first, and wait for their yes.
