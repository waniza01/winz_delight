import type { D1Database } from '@cloudflare/workers-types';
import { mediaRules } from '@shared/media-rules';
import type { PhotoVariant } from '@shared/schemas/media';
import { placeholders, queryAll, queryFirst, runAll } from '../../lib/database';

export type MediaOwner = { column: 'product_id' | 'builder_item_id'; id: number };
export type MediaKind = 'photo' | 'video';

export type MediaRow = {
  id: number;
  productId: number | null;
  builderItemId: number | null;
  kind: MediaKind;
  storageKey: string;
  variants: PhotoVariant[];
  width: number | null;
  height: number | null;
  altText: string;
  status: 'pending' | 'ready' | 'deleting';
};

type NewMedia = {
  owner: MediaOwner;
  kind: MediaKind;
  storageKey: string;
  variants: PhotoVariant[];
  bytesTotal: number;
};

type ReadyDetails = { width: number; height: number; durationMs?: number; bytesTotal: number };

const columns =
  'id, product_id, builder_item_id, kind, storage_key, variants, width, height, alt_text, status';
const providers = { photo: 'kv', video: 'cloudinary' } as const;

export const mediaRepository = (database: D1Database) => ({
  countActive: async ({ column, id }: MediaOwner, kind: MediaKind) => {
    const row = await database
      .prepare(
        `SELECT count(*) AS total FROM media WHERE ${column} = ? AND kind = ? AND (status = 'ready' OR (status = 'pending' AND created_at > unixepoch() - 3600))`,
      )
      .bind(id, kind)
      .first<{ total: number }>();
    return row?.total ?? 0;
  },

  reserve: async ({ owner, kind, storageKey, variants, bytesTotal }: NewMedia) => {
    const provider = providers[kind];
    const limit = kind === 'photo' ? mediaRules.photoStorageBytes : Number.MAX_SAFE_INTEGER;
    const row = await database
      .prepare(
        `INSERT INTO media (${owner.column}, kind, provider, storage_key, variants, bytes_total, sort_order)
         SELECT ?1, ?2, ?3, ?4, ?5, ?6, (SELECT coalesce(max(sort_order), 0) + 1 FROM media WHERE ${owner.column} = ?1)
         WHERE coalesce((SELECT total_bytes FROM v_media_storage_total WHERE provider = ?3), 0) + ?6 <= ?7
         RETURNING id`,
      )
      .bind(owner.id, kind, provider, storageKey, JSON.stringify(variants), bytesTotal, limit)
      .first<{ id: number }>();
    return row?.id ?? null;
  },

  markReady: (id: number, { width, height, durationMs, bytesTotal }: ReadyDetails) =>
    database
      .prepare(
        "UPDATE media SET status = 'ready', width = ?, height = ?, duration_ms = ?, bytes_total = ? WHERE id = ? AND status = 'pending'",
      )
      .bind(width, height, durationMs ?? null, bytesTotal, id)
      .run(),

  find: (id: number) =>
    queryFirst<MediaRow>(database.prepare(`SELECT ${columns} FROM media WHERE id = ?`).bind(id)),

  listReady: (column: MediaOwner['column'], ownerId?: number) =>
    queryAll<MediaRow>(
      database
        .prepare(
          `SELECT ${columns} FROM media WHERE status = 'ready' AND ${ownerId === undefined ? `${column} IS NOT NULL` : `${column} = ?`} ORDER BY sort_order, id`,
        )
        .bind(...(ownerId === undefined ? [] : [ownerId])),
    ),

  setDeleted: (id: number, isDeleted: boolean) =>
    database
      .prepare(
        isDeleted
          ? "UPDATE media SET status = 'deleting', deleted_at = unixepoch() WHERE id = ? AND status = 'ready'"
          : "UPDATE media SET status = 'ready', deleted_at = NULL WHERE id = ? AND status = 'deleting'",
      )
      .bind(id)
      .run(),

  reorder: (productId: number, ids: number[]) =>
    runAll(
      database,
      ids.map((id, index) =>
        database
          .prepare('UPDATE media SET sort_order = ? WHERE id = ? AND product_id = ?')
          .bind(index + 1, id, productId),
      ),
    ),

  listExpired: () =>
    queryAll<MediaRow>(
      database
        .prepare(
          `SELECT ${columns
            .split(', ')
            .map((column) => `m.${column}`)
            .join(', ')}
           FROM media m
           LEFT JOIN products p ON p.id = m.product_id
           LEFT JOIN builder_items b ON b.id = m.builder_item_id
           WHERE m.deleted_at <= unixepoch() - ?1
              OR p.deleted_at <= unixepoch() - ?1
              OR b.deleted_at <= unixepoch() - ?1
              OR (m.status = 'pending' AND m.created_at <= unixepoch() - ?2)
           LIMIT 40`,
        )
        .bind(mediaRules.undoSeconds, mediaRules.pendingSeconds),
    ),

  forget: (ids: number[]) =>
    database
      .prepare(`DELETE FROM media WHERE id IN (${placeholders(ids.length)})`)
      .bind(...ids)
      .run(),

  removeEmptyOwners: () =>
    database.batch(
      (
        [
          ['products', 'product_id'],
          ['builder_items', 'builder_item_id'],
        ] as const
      ).map(([table, column]) =>
        database
          .prepare(
            `DELETE FROM ${table} WHERE deleted_at <= unixepoch() - ? AND NOT EXISTS (SELECT 1 FROM media WHERE media.${column} = ${table}.id)`,
          )
          .bind(mediaRules.undoSeconds),
      ),
    ),
});
