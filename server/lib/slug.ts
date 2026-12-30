import type { D1Database } from '@cloudflare/workers-types';

export const slugify = (text: string) =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'item';

export const uniqueSlug = async (
  database: D1Database,
  table: 'products' | 'categories',
  title: string,
) => {
  const base = slugify(title);
  const { results } = await database
    .prepare(`SELECT slug FROM ${table} WHERE slug = ?1 OR slug GLOB ?1 || '-[0-9]*'`)
    .bind(base)
    .all<{ slug: string }>();
  const taken = new Set(results.map(({ slug }) => slug));
  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
};
