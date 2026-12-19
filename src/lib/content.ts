import { getCollection } from 'astro:content';

export const getServices = async () =>
  (await getCollection('services')).sort((a, b) => a.data.order - b.data.order);

export const getPosts = async () =>
  (await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
