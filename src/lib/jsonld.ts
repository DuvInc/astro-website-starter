/** Structured data: what the page is, said in the vocabulary search engines read. */
import { site } from '../site.config';

export interface Crumb {
  label: string;
  href: string;
}

export interface Article {
  date: Date;
  updated?: Date;
  author?: string;
}

const clean = (node: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(node).filter(([, value]) => value !== undefined));

export function graphFor(input: {
  origin: URL;
  url: string;
  title: string;
  description: string;
  image: string;
  trail: Crumb[];
  article?: Article;
}) {
  const { origin, url, title, description, image, trail, article } = input;
  const owner = new URL('/#owner', origin).href;
  const nodes: Record<string, unknown>[] = [];

  if (url === new URL('/', origin).href) {
    nodes.push(
      clean({
        '@type': site.type,
        '@id': owner,
        name: site.name,
        url,
        email: site.email,
        description: site.description,
        sameAs: site.profiles.length ? site.profiles : undefined,
      }),
      { '@type': 'WebSite', name: site.name, url, inLanguage: site.language, publisher: { '@id': owner } },
    );
  }

  if (trail.length > 1) {
    nodes.push({
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.label,
        item: new URL(crumb.href, origin).href,
      })),
    });
  }

  if (article) {
    nodes.push(
      clean({
        '@type': 'BlogPosting',
        headline: title,
        description,
        image,
        mainEntityOfPage: url,
        inLanguage: site.language,
        datePublished: article.date.toISOString(),
        dateModified: (article.updated ?? article.date).toISOString(),
        author: article.author ? { '@type': 'Person', name: article.author } : { '@type': site.type, name: site.name },
        publisher: { '@type': site.type, '@id': owner, name: site.name },
      }),
    );
  }

  return nodes.length ? { '@context': 'https://schema.org', '@graph': nodes } : undefined;
}

/** Safe inside a `<script>`: no `</script>` can appear in the output. */
export const serialize = (node: object): string => JSON.stringify(node).replace(/</g, '\\u003c');
