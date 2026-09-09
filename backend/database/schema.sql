-- Diamond Hill Resort — database schema
-- Safe to re-run: every statement uses IF NOT EXISTS and never drops existing data.

CREATE DATABASE IF NOT EXISTS diamond_hill_resort
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE diamond_hill_resort;

-- ------------------------------------------------------------------
-- enquiries — submissions from the "Plan Your Koyana Getaway" form
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enquiries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  email VARCHAR(190) NULL,
  check_in DATE NULL,
  check_out DATE NULL,
  guests SMALLINT UNSIGNED NULL,
  interested_in VARCHAR(50) NULL,
  message TEXT NULL,
  status ENUM('new', 'contacted', 'confirmed', 'closed') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_enquiries_status (status),
  INDEX idx_enquiries_created_at (created_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ------------------------------------------------------------------
-- stays — room/stay types shown in the Stay section and managed by admins
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stays (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(160) NOT NULL,
  short_description VARCHAR(255) NULL,
  description TEXT NULL,
  guest_capacity SMALLINT UNSIGNED NULL,
  stay_type VARCHAR(80) NULL,
  featured_image VARCHAR(500) NULL,
  featured_image_public_id VARCHAR(255) NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  -- Inventory is opt-in per stay — inventory_enabled = 0 means "contact for
  -- availability" (manual), which is the correct default for every stay
  -- until an admin enters a real total_units value for it.
  inventory_enabled TINYINT(1) NOT NULL DEFAULT 0,
  total_units INT UNSIGNED NULL,
  -- Pricing is opt-in per stay too — pricing_enabled = 0 means "Contact for
  -- Price", the correct default until an admin enters a real base_price.
  pricing_enabled TINYINT(1) NOT NULL DEFAULT 0,
  base_price DECIMAL(10,2) NULL,
  weekend_price DECIMAL(10,2) NULL,
  price_unit VARCHAR(20) NOT NULL DEFAULT 'per_night',
  tax_percentage DECIMAL(5,2) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_stays_slug (slug),
  INDEX idx_stays_active (is_active),
  INDEX idx_stays_featured_sort (is_featured, sort_order)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- Brings an existing table (created by an earlier version of this schema) up
-- to date without touching any rows already in it. Written with a portable
-- information_schema check rather than "ADD COLUMN IF NOT EXISTS", which
-- MySQL (unlike MariaDB) does not support.
SET @stays_sort_order_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stays' AND COLUMN_NAME = 'sort_order'
);
SET @stays_sort_order_sql = IF(
  @stays_sort_order_exists = 0,
  'ALTER TABLE stays ADD COLUMN sort_order INT NOT NULL DEFAULT 0',
  'SELECT 1'
);
PREPARE stmt FROM @stays_sort_order_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE stays MODIFY COLUMN guest_capacity SMALLINT UNSIGNED NULL;

SET @stays_featured_image_public_id_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stays' AND COLUMN_NAME = 'featured_image_public_id'
);
SET @stays_featured_image_public_id_sql = IF(
  @stays_featured_image_public_id_exists = 0,
  'ALTER TABLE stays ADD COLUMN featured_image_public_id VARCHAR(255) NULL AFTER featured_image',
  'SELECT 1'
);
PREPARE stmt FROM @stays_featured_image_public_id_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @stays_inventory_enabled_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stays' AND COLUMN_NAME = 'inventory_enabled'
);
SET @stays_inventory_enabled_sql = IF(
  @stays_inventory_enabled_exists = 0,
  'ALTER TABLE stays ADD COLUMN inventory_enabled TINYINT(1) NOT NULL DEFAULT 0 AFTER sort_order',
  'SELECT 1'
);
PREPARE stmt FROM @stays_inventory_enabled_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @stays_total_units_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stays' AND COLUMN_NAME = 'total_units'
);
SET @stays_total_units_sql = IF(
  @stays_total_units_exists = 0,
  'ALTER TABLE stays ADD COLUMN total_units INT UNSIGNED NULL AFTER inventory_enabled',
  'SELECT 1'
);
PREPARE stmt FROM @stays_total_units_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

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
-- gallery_images — photos shown in the resort gallery and managed by admins
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS gallery_images (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  category ENUM('resort', 'stay', 'trekking', 'jungle-safari', 'camping', 'food', 'nature') NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  image_public_id VARCHAR(255) NULL,
  alt_text VARCHAR(255) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_gallery_category (category),
  INDEX idx_gallery_active_sort (is_active, sort_order),
  INDEX idx_gallery_featured_sort (is_featured, sort_order)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

SET @gallery_is_featured_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'gallery_images' AND COLUMN_NAME = 'is_featured'
);
SET @gallery_is_featured_sql = IF(
  @gallery_is_featured_exists = 0,
  'ALTER TABLE gallery_images ADD COLUMN is_featured TINYINT(1) NOT NULL DEFAULT 0',
  'SELECT 1'
);
PREPARE stmt FROM @gallery_is_featured_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE gallery_images
  MODIFY COLUMN category ENUM('resort', 'stay', 'trekking', 'jungle-safari', 'camping', 'food', 'nature') NOT NULL;

SET @gallery_image_public_id_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'gallery_images' AND COLUMN_NAME = 'image_public_id'
);
SET @gallery_image_public_id_sql = IF(
  @gallery_image_public_id_exists = 0,
  'ALTER TABLE gallery_images ADD COLUMN image_public_id VARCHAR(255) NULL AFTER image_url',
  'SELECT 1'
);
PREPARE stmt FROM @gallery_image_public_id_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------------
-- admin_users — backs admin authentication (POST /api/admin/auth/login).
-- Rows are created via `npm run seed:admin`, never inserted with a
-- plain-text password — password_hash always stores a bcrypt hash.
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_admin_users_email (email)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ------------------------------------------------------------------
-- experiences — resort experiences/activities (trekking, jungle safari,
-- camping, etc.) shown on the homepage preview and the /experiences page,
-- managed by admins. No fake production content is seeded here — admins
-- add real experiences through the CMS.
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS experiences (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  slug VARCHAR(160) NOT NULL,
  short_description VARCHAR(255) NULL,
  description TEXT NULL,
  image_url VARCHAR(500) NULL,
  image_public_id VARCHAR(255) NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_experiences_slug (slug),
  INDEX idx_experiences_active (is_active),
  INDEX idx_experiences_featured_sort (is_featured, sort_order)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ------------------------------------------------------------------
-- dining_items — dining/food offerings (breakfast, lunch, dinner, group
-- dining, etc.) shown on the homepage preview and the /dining page,
-- managed by admins. No menus, prices or ordering — informational only.
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dining_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  slug VARCHAR(160) NOT NULL,
  short_description VARCHAR(255) NULL,
  description TEXT NULL,
  image_url VARCHAR(500) NULL,
  image_public_id VARCHAR(255) NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_dining_items_slug (slug),
  INDEX idx_dining_items_active (is_active),
  INDEX idx_dining_items_featured_sort (is_featured, sort_order)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ------------------------------------------------------------------
-- site_content — simple flexible key/value store for editable website
-- copy (About, Contact, Homepage, Experiences intro, Dining intro). The
-- whitelist of keys the CMS is allowed to read/write lives in
-- backend/src/utils/siteContentKeys.js — this table itself places no
-- restriction on content_key, so that whitelist is what keeps this from
-- ever being used to store secrets or unrelated data.
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS site_content (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  content_key VARCHAR(100) NOT NULL,
  content_value TEXT NULL,
  content_type VARCHAR(20) NOT NULL DEFAULT 'text',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_site_content_key (content_key)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ------------------------------------------------------------------
-- bookings — reservation REQUESTS submitted from /booking. This is not an
-- online booking/payment system: a guest requests a stay, and an admin
-- reviews/confirms it by phone/WhatsApp (see PATCH /api/admin/bookings/:id/status).
-- stay_id is RESTRICT, not CASCADE, on delete — a Stay with booking history
-- cannot be deleted (only deactivated), so a booking's stay link is never
-- silently lost and bookings are never deleted as a side effect.
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_reference VARCHAR(30) NOT NULL,
  stay_id INT UNSIGNED NOT NULL,
  guest_name VARCHAR(120) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  email VARCHAR(190) NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  adults SMALLINT UNSIGNED NOT NULL,
  children SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  total_guests SMALLINT UNSIGNED NOT NULL,
  special_request TEXT NULL,
  status ENUM('pending', 'contacted', 'confirmed', 'checked_in', 'checked_out', 'cancelled')
    NOT NULL DEFAULT 'pending',
  admin_notes TEXT NULL,
  -- Price snapshot at time of request — preserves what the guest was shown
  -- even if the Stay's pricing changes later. Never recalculated after the
  -- fact (see backend/src/services/pricingService.js).
  quoted_subtotal DECIMAL(10,2) NULL,
  quoted_tax DECIMAL(10,2) NULL,
  quoted_total DECIMAL(10,2) NULL,
  quoted_currency VARCHAR(3) NOT NULL DEFAULT 'INR',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_bookings_reference (booking_reference),
  INDEX idx_bookings_status (status),
  INDEX idx_bookings_created_at (created_at),
  INDEX idx_bookings_check_in (check_in),
  -- Covers the availability overlap query (stay_id + date range + status),
  -- the hot path for both the public availability check and the
  -- confirm-time recheck below.
  INDEX idx_bookings_stay_dates_status (stay_id, check_in, check_out, status),
  CONSTRAINT fk_bookings_stay FOREIGN KEY (stay_id) REFERENCES stays (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ------------------------------------------------------------------
-- email_logs — delivery log for booking-related transactional emails
-- (booking_request_guest, booking_request_admin, booking_confirmed,
-- booking_cancelled). No email content or SMTP credentials are stored here.
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS email_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id INT UNSIGNED NOT NULL,
  email_type VARCHAR(50) NOT NULL,
  recipient VARCHAR(190) NOT NULL,
  status ENUM('sent', 'failed') NOT NULL,
  error_message VARCHAR(500) NULL,
  sent_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email_logs_booking (booking_id),
  INDEX idx_email_logs_type (email_type),
  CONSTRAINT fk_email_logs_booking FOREIGN KEY (booking_id) REFERENCES bookings (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ------------------------------------------------------------------
-- stay_availability_overrides — per-date exceptions to a stay's normal
-- total_units (closures, maintenance blocks, temporary capacity changes).
-- available_units, when set, is the TOTAL inventory for that date (before
-- confirmed bookings are subtracted) — not "units remaining". `note` is
-- admin-only and must never be returned from a public endpoint.
-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stay_availability_overrides (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  stay_id INT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  available_units INT UNSIGNED NULL,
  is_closed TINYINT(1) NOT NULL DEFAULT 0,
  note VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_stay_availability_overrides_stay_date (stay_id, date),
  CONSTRAINT fk_stay_availability_overrides_stay FOREIGN KEY (stay_id) REFERENCES stays (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ------------------------------------------------------------------
-- stay_rate_overrides — admin-entered seasonal/date-specific nightly rates
-- (e.g. "Christmas Week", "Monsoon Special"). Priority resolves overlapping
-- rules; ties break on most-recently-updated (see pricingService.js).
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
