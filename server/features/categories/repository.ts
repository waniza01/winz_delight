import type { D1Database } from '@cloudflare/workers-types';
import type { CategoryInput } from '@shared/schemas/product';
import { insertReturningId, nextSortOrder, queryAll } from '../../lib/database';
import { uniqueSlug } from '../../lib/slug';

export type Category = { id: number; name: string; slug: string; summary: string };

export const categoryRepository = (database: D1Database) => ({
  list: () =>
    queryAll<Category>(
      database.prepare(
        'SELECT id, name, slug, summary FROM categories WHERE is_visible = 1 ORDER BY sort_order, id',
      ),
    ),

  create: async ({ name, summary }: CategoryInput) =>
    insertReturningId(
      database
        .prepare(
          `INSERT INTO categories (name, slug, summary, sort_order) VALUES (?, ?, ?, ${nextSortOrder('categories')}) RETURNING id`,
        )
        .bind(name, await uniqueSlug(database, 'categories', name), summary),
    ),
});
