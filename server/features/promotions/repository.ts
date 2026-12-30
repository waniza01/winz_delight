import type { D1Database } from '@cloudflare/workers-types';
import type { Discount } from '@shared/pricing';
import type { ThemeKey } from '@shared/promotion-themes';
import type { PromotionScope } from '@shared/schemas/promotion';
import { insertReturningId, queryAll } from '../../lib/database';

export type LivePromotion = Discount & {
  id: number;
  themeKey: ThemeKey;
  badgeText: string;
  bannerText: string;
  endsAt: number | null;
};

export type PromotionRow = LivePromotion & {
  name: string;
  startsAt: number | null;
  isEnabled: boolean;
  scope: PromotionScope;
};

export type PromotionRecord = Omit<PromotionRow, 'id' | 'isEnabled'>;

const publicColumns =
  'id, theme_key, badge_text, banner_text, discount_type, discount_value, ends_at';

const recordValues = (record: PromotionRecord) => [
  record.name,
  record.themeKey,
  record.badgeText,
  record.bannerText,
  record.discountType,
  record.discountValue,
  record.startsAt,
  record.endsAt,
  record.scope,
];

export const promotionRepository = (database: D1Database) => ({
  listLive: () =>
    queryAll<LivePromotion>(
      database.prepare(
        `SELECT ${publicColumns} FROM v_live_promotions ORDER BY priority DESC, id DESC`,
      ),
    ),

  list: () =>
    queryAll<PromotionRow>(
      database.prepare(
        `SELECT ${publicColumns}, name, starts_at, is_enabled, scope FROM promotions ORDER BY id`,
      ),
    ),

  listTargets: () =>
    queryAll<{ promotionId: number; targetId: number }>(
      database.prepare('SELECT promotion_id, target_id FROM promotion_targets'),
    ),

  create: (record: PromotionRecord) =>
    insertReturningId(
      database
        .prepare(
          'INSERT INTO promotions (name, theme_key, badge_text, banner_text, discount_type, discount_value, starts_at, ends_at, scope) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id',
        )
        .bind(...recordValues(record)),
    ),

  update: (id: number, record: PromotionRecord) =>
    database
      .prepare(
        'UPDATE promotions SET name = ?, theme_key = ?, badge_text = ?, banner_text = ?, discount_type = ?, discount_value = ?, starts_at = ?, ends_at = ?, scope = ?, updated_at = unixepoch() WHERE id = ?',
      )
      .bind(...recordValues(record), id)
      .run(),

  replaceTargets: (id: number, targetIds: number[]) =>
    database.batch([
      database.prepare('DELETE FROM promotion_targets WHERE promotion_id = ?').bind(id),
      ...[...new Set(targetIds)].map((targetId) =>
        database
          .prepare('INSERT INTO promotion_targets (promotion_id, target_id) VALUES (?, ?)')
          .bind(id, targetId),
      ),
    ]),

  setEnabled: (id: number, isEnabled: boolean) =>
    database
      .prepare(
        'UPDATE promotions SET is_enabled = ?1, priority = CASE ?1 WHEN 1 THEN (SELECT max(priority) + 1 FROM promotions) ELSE priority END, updated_at = unixepoch() WHERE id = ?2',
      )
      .bind(Number(isEnabled), id)
      .run(),

  remove: (id: number) => database.prepare('DELETE FROM promotions WHERE id = ?').bind(id).run(),
});
