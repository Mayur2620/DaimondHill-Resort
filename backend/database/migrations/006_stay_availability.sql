-- Stay availability + inventory management. Safe to re-run — every ALTER is
-- guarded by an information_schema check (MySQL has no "ADD COLUMN IF NOT
-- EXISTS"), and the new table uses CREATE TABLE IF NOT EXISTS. Never drops
-- or alters existing data.
--
-- IMPORTANT: every existing stay is left with inventory_enabled = 0 (manual
-- "contact for availability") — no room counts are invented here. An admin
-- must explicitly turn inventory on and enter a real total_units value per
-- stay via /admin/stays/:id/edit.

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

-- ------------------------------------------------------------------
-- stay_availability_overrides — per-date exceptions to a stay's normal
-- total_units (closures, maintenance blocks, temporary capacity changes).
-- available_units, when set, is the TOTAL inventory for that date (before
-- confirmed bookings are subtracted) — not "units remaining". `note` is
-- admin-only and must never be returned from a public endpoint.
-- stay_id is ON DELETE CASCADE — an override only has meaning attached to
-- its stay, unlike bookings which must survive stay deletion.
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

-- Speeds up the availability overlap query (stay_id + date-range + status),
-- which is the hot path for both the public availability check and the
-- confirm-time recheck.
SET @bookings_stay_dates_status_idx_exists = (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND INDEX_NAME = 'idx_bookings_stay_dates_status'
);
SET @bookings_stay_dates_status_idx_sql = IF(
  @bookings_stay_dates_status_idx_exists = 0,
  'CREATE INDEX idx_bookings_stay_dates_status ON bookings (stay_id, check_in, check_out, status)',
  'SELECT 1'
);
PREPARE stmt FROM @bookings_stay_dates_status_idx_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
