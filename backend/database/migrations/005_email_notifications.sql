-- Booking email notifications: a lightweight delivery log only — no email
-- content is stored, and no SMTP credentials ever live in the database.
-- Safe to re-run — uses CREATE TABLE IF NOT EXISTS and never drops or
-- truncates an existing table.
--
-- email_logs.booking_id is ON DELETE CASCADE (unlike bookings.stay_id,
-- which is RESTRICT): a log row only has meaning attached to its booking,
-- so if a booking were ever removed its logs should go with it. Bookings
-- themselves are never deleted by any existing admin action today.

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
