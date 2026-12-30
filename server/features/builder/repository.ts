import type { D1Database } from '@cloudflare/workers-types';
import type { BuilderItemInput } from '@shared/schemas/builder';
import { insertReturningId, nextSortOrder, queryAll } from '../../lib/database';

export type BuilderItemRow = { id: number; name: string; isAvailable: boolean };

export const builderRepository = (database: D1Database) => ({
  list: () =>
    queryAll<BuilderItemRow>(
      database.prepare(
        'SELECT id, name, is_available FROM builder_items WHERE deleted_at IS NULL ORDER BY sort_order, id',
      ),
    ),

  create: ({ name, isAvailable }: BuilderItemInput) =>
    insertReturningId(
      database
        .prepare(
          `INSERT INTO builder_items (name, is_available, sort_order) VALUES (?, ?, ${nextSortOrder('builder_items')}) RETURNING id`,
        )
        .bind(name, Number(isAvailable)),
    ),

  update: (id: number, { name, isAvailable }: BuilderItemInput) =>
    database
      .prepare(
        'UPDATE builder_items SET name = ?, is_available = ?, updated_at = unixepoch() WHERE id = ?',
      )
      .bind(name, Number(isAvailable), id)
      .run(),

  remove: (id: number) =>
    database
      .prepare('UPDATE builder_items SET deleted_at = unixepoch() WHERE id = ?')
      .bind(id)
      .run(),
});
