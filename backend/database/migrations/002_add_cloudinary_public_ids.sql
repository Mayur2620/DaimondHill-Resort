-- Add Cloudinary public IDs without changing any existing image URLs or data.
-- This migration is safe to re-run against MySQL 8+ and MariaDB.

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
