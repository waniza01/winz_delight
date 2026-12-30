CREATE TABLE categories (
  id         INTEGER PRIMARY KEY,
  name       TEXT    NOT NULL CHECK (length(trim(name)) > 0),
  slug       TEXT    NOT NULL UNIQUE CHECK (length(slug) > 0 AND slug NOT GLOB '*[^a-z0-9-]*'),
  summary    TEXT    NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible INTEGER NOT NULL DEFAULT 1 CHECK (is_visible IN (0, 1)),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
) STRICT;

INSERT INTO categories (name, slug, summary, sort_order) VALUES
  ('Cakes and cupcakes', 'cakes', 'Choose one of ours, or send a picture of any design you like. You pick the size, the flavour and the words on top.', 1),
  ('Bouquets', 'bouquets', 'Fresh flowers, chocolates, or both together, wrapped in your colours.', 2),
  ('Baskets', 'baskets', 'For Eid, weddings, birthdays and new babies. Ready-made, or filled with the things you choose.', 3);

CREATE TABLE products (
  id              INTEGER PRIMARY KEY,
  category_id     INTEGER NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
  title           TEXT    NOT NULL CHECK (length(trim(title)) > 0),
  slug            TEXT    NOT NULL CHECK (length(slug) > 0 AND slug NOT GLOB '*[^a-z0-9-]*'),
  description     TEXT    NOT NULL DEFAULT '',
  price_mode      TEXT    NOT NULL DEFAULT 'fixed'
                          CHECK (price_mode IN ('fixed', 'starting_from', 'ask_whatsapp')),
  base_price      INTEGER CHECK (base_price > 0),
  flavours        TEXT    NOT NULL DEFAULT '[]'
                          CHECK (CASE WHEN json_valid(flavours) THEN json_type(flavours) = 'array' ELSE 0 END),
  is_customisable INTEGER NOT NULL DEFAULT 1 CHECK (is_customisable IN (0, 1)),
  is_visible      INTEGER NOT NULL DEFAULT 0 CHECK (is_visible IN (0, 1)),
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at      INTEGER NOT NULL DEFAULT (unixepoch()),
  deleted_at      INTEGER,
  CHECK (price_mode = 'ask_whatsapp' OR base_price IS NOT NULL)
) STRICT;

CREATE UNIQUE INDEX idx_products_slug ON products (slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_category ON products (category_id, sort_order, id);

CREATE TABLE product_sizes (
  id         INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  label      TEXT    NOT NULL CHECK (length(trim(label)) > 0),
  price      INTEGER NOT NULL CHECK (price > 0),
  sort_order INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE INDEX idx_product_sizes_product ON product_sizes (product_id, sort_order, id);

CREATE TABLE builder_items (
  id           INTEGER PRIMARY KEY,
  name         TEXT    NOT NULL CHECK (length(trim(name)) > 0),
  is_available INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0, 1)),
  sort_order   INTEGER NOT NULL DEFAULT 0,
  created_at   INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at   INTEGER NOT NULL DEFAULT (unixepoch()),
  deleted_at   INTEGER
) STRICT;

CREATE TABLE media (
  id              INTEGER PRIMARY KEY,
  product_id      INTEGER REFERENCES products (id) ON DELETE RESTRICT,
  builder_item_id INTEGER REFERENCES builder_items (id) ON DELETE RESTRICT,
  kind            TEXT    NOT NULL CHECK (kind IN ('photo', 'video')),
  provider        TEXT    NOT NULL CHECK (provider IN ('kv', 'cloudinary')),
  storage_key     TEXT    NOT NULL UNIQUE CHECK (length(trim(storage_key)) > 0 AND storage_key NOT GLOB '*://*'),
  variants        TEXT    NOT NULL DEFAULT '[]'
                          CHECK (CASE WHEN json_valid(variants) THEN json_type(variants) = 'array' ELSE 0 END),
  width           INTEGER CHECK (width > 0),
  height          INTEGER CHECK (height > 0),
  duration_ms     INTEGER CHECK (duration_ms > 0),
  bytes_total     INTEGER NOT NULL CHECK (bytes_total >= 0),
  alt_text        TEXT    NOT NULL DEFAULT '',
  sort_order      INTEGER NOT NULL DEFAULT 0,
  status          TEXT    NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'deleting')),
  created_at      INTEGER NOT NULL DEFAULT (unixepoch()),
  deleted_at      INTEGER,
  CHECK ((product_id IS NULL) <> (builder_item_id IS NULL)),
  CHECK ((kind = 'photo') = (provider = 'kv')),
  CHECK ((status = 'deleting') = (deleted_at IS NOT NULL))
) STRICT;

CREATE INDEX idx_media_product ON media (product_id, sort_order, id);
CREATE INDEX idx_media_builder_item ON media (builder_item_id, sort_order, id);

CREATE TABLE promotions (
  id             INTEGER PRIMARY KEY,
  name           TEXT    NOT NULL CHECK (length(trim(name)) > 0),
  theme_key      TEXT    NOT NULL CHECK (length(theme_key) > 0 AND theme_key NOT GLOB '*[^a-z0-9-]*'),
  badge_text     TEXT    NOT NULL DEFAULT '',
  banner_text    TEXT    NOT NULL DEFAULT '',
  discount_type  TEXT    NOT NULL DEFAULT 'none' CHECK (discount_type IN ('none', 'percent', 'fixed')),
  discount_value INTEGER NOT NULL DEFAULT 0,
  starts_at      INTEGER,
  ends_at        INTEGER,
  is_enabled     INTEGER NOT NULL DEFAULT 0 CHECK (is_enabled IN (0, 1)),
  priority       INTEGER NOT NULL DEFAULT 0,
  scope          TEXT    NOT NULL DEFAULT 'shop' CHECK (scope IN ('shop', 'categories', 'products')),
  created_at     INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at     INTEGER NOT NULL DEFAULT (unixepoch()),
  CHECK (
       (discount_type = 'none'    AND discount_value = 0)
    OR (discount_type = 'percent' AND discount_value BETWEEN 1 AND 99)
    OR (discount_type = 'fixed'   AND discount_value > 0)
  ),
  CHECK (starts_at IS NULL OR ends_at IS NULL OR ends_at > starts_at)
) STRICT;

INSERT INTO promotions (name, theme_key, badge_text, banner_text, discount_type, discount_value) VALUES
  ('Eid', 'eid', 'Eid offer', '15% off everything for Eid', 'percent', 15),
  ('Ramzan', 'ramzan', 'Ramzan', '10% off everything in Ramzan', 'percent', 10),
  ('First anniversary', 'anniversary', 'One year', '20% off everything, because Winz Delight is one year old', 'percent', 20),
  ('Simple discount', 'sale', 'Discount', '10% off everything', 'percent', 10);

CREATE TABLE promotion_targets (
  promotion_id INTEGER NOT NULL REFERENCES promotions (id) ON DELETE CASCADE,
  target_id    INTEGER NOT NULL,
  PRIMARY KEY (promotion_id, target_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE site_settings (
  setting_key   TEXT    PRIMARY KEY,
  setting_value TEXT    NOT NULL DEFAULT '',
  updated_at    INTEGER NOT NULL DEFAULT (unixepoch())
) STRICT, WITHOUT ROWID;

INSERT INTO site_settings (setting_key, setting_value) VALUES ('shop', '{"shopName":"Winz Delight"}');

CREATE TABLE payment_accounts (
  id             INTEGER PRIMARY KEY,
  method         TEXT    NOT NULL CHECK (length(trim(method)) > 0),
  account_title  TEXT    NOT NULL,
  account_number TEXT    NOT NULL,
  sort_order     INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE TABLE admin_users (
  id              INTEGER PRIMARY KEY,
  username        TEXT    NOT NULL COLLATE NOCASE UNIQUE,
  password_scheme TEXT    NOT NULL,
  password_salt   TEXT    NOT NULL,
  password_hash   TEXT    NOT NULL,
  is_active       INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at      INTEGER NOT NULL DEFAULT (unixepoch())
) STRICT;

CREATE TABLE admin_sessions (
  token_hash TEXT    PRIMARY KEY,
  admin_id   INTEGER NOT NULL REFERENCES admin_users (id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  expires_at INTEGER NOT NULL,
  CHECK (expires_at > created_at)
) STRICT, WITHOUT ROWID;

CREATE INDEX idx_admin_sessions_expires ON admin_sessions (expires_at);

CREATE TABLE login_attempts (
  id           INTEGER PRIMARY KEY,
  visitor_hash TEXT    NOT NULL,
  succeeded    INTEGER NOT NULL CHECK (succeeded IN (0, 1)),
  attempted_at INTEGER NOT NULL DEFAULT (unixepoch())
) STRICT;

CREATE INDEX idx_login_attempts_visitor ON login_attempts (visitor_hash, attempted_at);

CREATE VIEW v_live_promotions AS
SELECT *
FROM promotions
WHERE is_enabled = 1
  AND (starts_at IS NULL OR starts_at <= unixepoch())
  AND (ends_at IS NULL OR ends_at > unixepoch());

CREATE VIEW v_winning_promotions AS
SELECT product_id, promotion_id
FROM (
  SELECT
    p.id AS product_id,
    lp.id AS promotion_id,
    ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY lp.priority DESC, lp.id DESC) AS pick_order
  FROM products p
  JOIN v_live_promotions lp
    ON lp.scope = 'shop'
    OR EXISTS (
      SELECT 1
      FROM promotion_targets t
      WHERE t.promotion_id = lp.id
        AND t.target_id = CASE lp.scope WHEN 'categories' THEN p.category_id ELSE p.id END
    )
)
WHERE pick_order = 1;

CREATE VIEW v_shop_products AS
SELECT
  p.id,
  p.title,
  p.slug,
  p.description,
  p.category_id,
  p.price_mode,
  p.base_price,
  p.flavours,
  p.is_customisable,
  p.sort_order,
  w.promotion_id
FROM products p
JOIN categories c ON c.id = p.category_id AND c.is_visible = 1
LEFT JOIN v_winning_promotions w ON w.product_id = p.id
WHERE p.is_visible = 1
  AND p.deleted_at IS NULL;

CREATE VIEW v_media_storage_total AS
SELECT provider, sum(bytes_total) AS total_bytes
FROM media
GROUP BY provider;
