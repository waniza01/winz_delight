import type { D1Database } from '@cloudflare/workers-types';
import type { PriceMode } from '@shared/pricing';
import type { ProductInput } from '@shared/schemas/product';
import { insertReturningId, nextSortOrder, queryAll, queryFirst } from '../../lib/database';
import { uniqueSlug } from '../../lib/slug';

export type ProductSize = { label: string; price: number };

export type ProductRow = {
  id: number;
  title: string;
  slug: string;
  description: string;
  categoryId: number;
  priceMode: PriceMode;
  basePrice: number | null;
  flavours: string[];
  isCustomisable: boolean;
};

export type ShopProductRow = ProductRow & { promotionId: number | null };
export type AdminProductRow = ProductRow & { isVisible: boolean };

const columns =
  'id, title, slug, description, category_id, price_mode, base_price, flavours, is_customisable';

const editableValues = (input: ProductInput) => [
  input.title,
  input.categoryId,
  input.description,
  input.priceMode,
  input.basePrice,
  JSON.stringify(input.flavours),
  Number(input.isCustomisable),
  Number(input.isVisible),
];

export const productRepository = (database: D1Database) => ({
  listForShop: () =>
    queryAll<ShopProductRow>(
      database.prepare(
        `SELECT ${columns}, promotion_id FROM v_shop_products ORDER BY sort_order, id`,
      ),
    ),

  findForShop: (slug: string) =>
    queryFirst<ShopProductRow>(
      database
        .prepare(`SELECT ${columns}, promotion_id FROM v_shop_products WHERE slug = ?`)
        .bind(slug),
    ),

  listForAdmin: () =>
    queryAll<AdminProductRow>(
      database.prepare(
        `SELECT ${columns}, is_visible FROM products WHERE deleted_at IS NULL ORDER BY sort_order, id`,
      ),
    ),

  findForAdmin: (id: number) =>
    queryFirst<AdminProductRow>(
      database
        .prepare(`SELECT ${columns}, is_visible FROM products WHERE id = ? AND deleted_at IS NULL`)
        .bind(id),
    ),

  listSizes: (productId: number) =>
    queryAll<ProductSize>(
      database
        .prepare('SELECT label, price FROM product_sizes WHERE product_id = ? ORDER BY sort_order')
        .bind(productId),
    ),

  replaceSizes: (productId: number, sizes: ProductSize[]) =>
    database.batch([
      database.prepare('DELETE FROM product_sizes WHERE product_id = ?').bind(productId),
      ...sizes.map(({ label, price }, index) =>
        database
          .prepare(
            'INSERT INTO product_sizes (product_id, label, price, sort_order) VALUES (?, ?, ?, ?)',
          )
          .bind(productId, label, price, index),
      ),
    ]),

  create: async (input: ProductInput) =>
    insertReturningId(
      database
        .prepare(
          `INSERT INTO products (title, category_id, description, price_mode, base_price, flavours, is_customisable, is_visible, slug, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ${nextSortOrder('products')}) RETURNING id`,
        )
        .bind(...editableValues(input), await uniqueSlug(database, 'products', input.title)),
    ),

  update: (id: number, input: ProductInput) =>
    database
      .prepare(
        'UPDATE products SET title = ?, category_id = ?, description = ?, price_mode = ?, base_price = ?, flavours = ?, is_customisable = ?, is_visible = ?, updated_at = unixepoch() WHERE id = ? AND deleted_at IS NULL',
      )
      .bind(...editableValues(input), id)
      .run(),

  setVisible: (id: number, isVisible: boolean) =>
    database
      .prepare('UPDATE products SET is_visible = ?, updated_at = unixepoch() WHERE id = ?')
      .bind(Number(isVisible), id)
      .run(),

  remove: (id: number) =>
    database.prepare('UPDATE products SET deleted_at = unixepoch() WHERE id = ?').bind(id).run(),

  restore: (id: number) =>
    database.prepare('UPDATE products SET deleted_at = NULL WHERE id = ?').bind(id).run(),
});
