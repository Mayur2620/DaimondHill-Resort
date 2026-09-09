-- Pricing, seasonal rates, booking price snapshots, and resort packages.
-- Safe to re-run — every ALTER is guarded by an information_schema check,
-- new tables use CREATE TABLE IF NOT EXISTS. Never drops or alters existing
-- data.
--
-- IMPORTANT: every existing stay is left with pricing_enabled = 0 ("Contact
-- for Price") — no prices are invented here. An admin must explicitly turn
-- pricing on and enter a real base_price for it to show publicly.

SET @stays_pricing_enabled_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stays' AND COLUMN_NAME = 'pricing_enabled'
);
SET @stays_pricing_enabled_sql = IF(
  @stays_pricing_enabled_exists = 0,
  'ALTER TABLE stays ADD COLUMN pricing_enabled TINYINT(1) NOT NULL DEFAULT 0 AFTER total_units',
  'SELECT 1'
);
PREPARE stmt FROM @stays_pricing_enabled_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @stays_base_price_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stays' AND COLUMN_NAME = 'base_price'
);
SET @stays_base_price_sql = IF(
  @stays_base_price_exists = 0,
  'ALTER TABLE stays ADD COLUMN base_price DECIMAL(10,2) NULL AFTER pricing_enabled',
  'SELECT 1'
);
PREPARE stmt FROM @stays_base_price_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @stays_weekend_price_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stays' AND COLUMN_NAME = 'weekend_price'
);
SET @stays_weekend_price_sql = IF(
  @stays_weekend_price_exists = 0,
  'ALTER TABLE stays ADD COLUMN weekend_price DECIMAL(10,2) NULL AFTER base_price',
  'SELECT 1'
);
PREPARE stmt FROM @stays_weekend_price_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @stays_price_unit_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stays' AND COLUMN_NAME = 'price_unit'
);
SET @stays_price_unit_sql = IF(
  @stays_price_unit_exists = 0,
  "ALTER TABLE stays ADD COLUMN price_unit VARCHAR(20) NOT NULL DEFAULT 'per_night' AFTER weekend_price",
  'SELECT 1'
);
PREPARE stmt FROM @stays_price_unit_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @stays_tax_percentage_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stays' AND COLUMN_NAME = 'tax_percentage'
);
SET @stays_tax_percentage_sql = IF(
  @stays_tax_percentage_exists = 0,
  'ALTER TABLE stays ADD COLUMN tax_percentage DECIMAL(5,2) NULL AFTER price_unit',
  'SELECT 1'
);
PREPARE stmt FROM @stays_tax_percentage_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------------
-- stay_rate_overrides — admin-entered seasonal/date-specific nightly rates
-- (e.g. "Christmas Week", "Monsoon Special"). Priority resolves overlapping
-- rules; ties break on most-recently-updated (see pricingService.js).
-- stay_id is ON DELETE CASCADE — a rate only has meaning attached to its
-- stay, unlike bookings which must survive stay deletion.
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stay_rate_overrides (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  stay_id INT UNSIGNED NOT NULL,
  name VARCHAR(150) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  nightly_price DECIMAL(10,2) NOT NULL,
  priority INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_stay_rate_overrides_stay_dates_active (stay_id, start_date, end_date, is_active),
  CONSTRAINT fk_stay_rate_overrides_stay FOREIGN KEY (stay_id) REFERENCES stays (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ------------------------------------------------------------------
-- bookings — price snapshot at time of request. Preserves what the guest
-- was shown even if the Stay's pricing changes later — never recalculated
-- retroactively (see PART 46 of the phase spec this implements).
-- ------------------------------------------------------------------
SET @bookings_quoted_subtotal_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'quoted_subtotal'
);
SET @bookings_quoted_subtotal_sql = IF(
  @bookings_quoted_subtotal_exists = 0,
  'ALTER TABLE bookings ADD COLUMN quoted_subtotal DECIMAL(10,2) NULL AFTER admin_notes',
  'SELECT 1'
);
PREPARE stmt FROM @bookings_quoted_subtotal_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @bookings_quoted_tax_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'quoted_tax'
);
SET @bookings_quoted_tax_sql = IF(
  @bookings_quoted_tax_exists = 0,
  'ALTER TABLE bookings ADD COLUMN quoted_tax DECIMAL(10,2) NULL AFTER quoted_subtotal',
  'SELECT 1'
);
PREPARE stmt FROM @bookings_quoted_tax_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @bookings_quoted_total_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'quoted_total'
);
SET @bookings_quoted_total_sql = IF(
  @bookings_quoted_total_exists = 0,
  'ALTER TABLE bookings ADD COLUMN quoted_total DECIMAL(10,2) NULL AFTER quoted_tax',
  'SELECT 1'
);
PREPARE stmt FROM @bookings_quoted_total_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @bookings_quoted_currency_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'quoted_currency'
);
SET @bookings_quoted_currency_sql = IF(
  @bookings_quoted_currency_exists = 0,
  "ALTER TABLE bookings ADD COLUMN quoted_currency VARCHAR(3) NOT NULL DEFAULT 'INR' AFTER quoted_total",
  'SELECT 1'
);
PREPARE stmt FROM @bookings_quoted_currency_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------------
-- packages — resort packages/offers (e.g. "Family Weekend Package"),
-- managed by admins. No fake production packages are seeded here.
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS packages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(160) NOT NULL,
  short_description VARCHAR(255) NULL,
  description TEXT NULL,
  image_url VARCHAR(500) NULL,
  image_public_id VARCHAR(255) NULL,
  price DECIMAL(10,2) NULL,
  price_label VARCHAR(80) NULL,
  valid_from DATE NULL,
  valid_until DATE NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_packages_slug (slug),
  INDEX idx_packages_active_featured_sort (is_active, is_featured, sort_order)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
