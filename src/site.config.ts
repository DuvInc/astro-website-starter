/**
 * Who this site is. Start here: everything else reads from this file.
 *
 * The Worker imports it too, so keep it free of Astro and Node imports.
 */
export const site = {
  name: 'Your Name',
  /** One sentence: what you do, for whom. Search results and share cards use it. */
  description: 'Here goes one sentence that says what you do and for whom.',
  /** Your public address, no trailing slash. On Atelier201 the build replaces it with the site's own. */
  url: 'https://example.com',
  /** The language of the pages: `en`, `fr`, `pt-BR`. */
  language: 'en',
  email: 'hello@example.com',
  /** Schema.org type: `Organization`, `LocalBusiness`, `Person`, `ProfessionalService`... */
  type: 'Organization',
  /** Profiles that are you, as full URLs. They help search engines connect them. */
  profiles: [] as string[],
} as const;

/** The header. Four links at most: a phone shows them all, with no menu to open. */
export const nav = [
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About' },
  { href: '/blog', label: 'Blog' },
];

/** The one thing you want a visitor to do. The header, the hero and the last section share it. */
export const action = { href: '/contact', label: 'Get in touch' };

/** The small words of the interface. Translate them if your site is not in English. */
export const words = {
  home: 'Home',
  contact: 'Contact',
  legal: 'Legal',
  skip: 'Skip to content',
  mainMenu: 'Main',
  footerMenu: 'Footer',
  breadcrumb: 'Breadcrumb',
  updated: 'updated',
  rss: 'Follow by RSS',
  missingTitle: 'This page does not exist',
  missingText: 'It may have moved, or the address has a typo.',
  missingLink: 'Back to the home page',
};

/**
 * Pages you renamed or removed, so old links keep working.
 *
 *   moved: { '/old-page': '/new-page' }   permanent redirect, also written to `dist/_redirects`
 *                                         for a host that runs no Worker (Atelier201, Netlify)
 *   gone:  ['/removed-page']              "this page is gone for good"; without the Worker, the
 *                                         address answers with the 404 page instead
 */
export const moved: Record<string, string> = {};
export const gone: string[] = [];
