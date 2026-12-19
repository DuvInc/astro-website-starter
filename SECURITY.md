# Security policy

## Reporting a vulnerability

Please report privately rather than in a public issue, using GitHub's
[private vulnerability reporting](https://github.com/DuvInc/astro-website-starter/security/advisories/new)
on this repository. That opens a channel visible only to you and the maintainer.

This is a one-person project. You should get an acknowledgement within a few
days; if a week passes with no reply, feel free to nudge by opening a public
issue that says only that you are waiting on a private report, with no details.

Please include what an attacker can do, not only what looks wrong: the commit,
the configuration that exposes it, and the smallest reproduction you have.

## What is in scope

A static site has a small surface:

- **The Worker's paths** (`worker/index.ts`): anything that serves a file outside
  `dist/`, or redirects a visitor off the site.
- **The twins** (`integrations/machine-files.ts`): a title or a text that forges a
  front matter key, such as `canonical`.
- **The build**: content that injects a script into a page.

Out of scope: the placeholder content, and attacks that need commit access.

## If you started a site from this template

Replace the link above with your own repository. This file arrived with the code
and points at somebody else's advisories.
