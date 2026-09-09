-- Reservation-request system: bookings table only. Safe to re-run — uses
-- CREATE TABLE IF NOT EXISTS and never drops or truncates an existing table.
-- No rows are inserted by this migration.
--
-- stay_id is a FOREIGN KEY with ON DELETE RESTRICT: a Stay that has any
-- booking history cannot be deleted (the admin must deactivate it instead),
-- so a booking's stay reference — and the booking row itself — is never
-- silently lost or cascade-deleted.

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
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_bookings_reference (booking_reference),
  INDEX idx_bookings_status (status),
  INDEX idx_bookings_created_at (created_at),
  INDEX idx_bookings_check_in (check_in),
  CONSTRAINT fk_bookings_stay FOREIGN KEY (stay_id) REFERENCES stays (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
