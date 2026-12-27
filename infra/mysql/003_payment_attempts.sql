CREATE TABLE IF NOT EXISTS payment_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  midtrans_order_id VARCHAR(100) NOT NULL UNIQUE,
  snap_token VARCHAR(255) NULL,
  redirect_url TEXT NULL,
  transaction_id VARCHAR(100) NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_payment_attempts_order FOREIGN KEY (order_id) REFERENCES orders(id),
  INDEX idx_payment_attempts_order_created (order_id, created_at)
);

INSERT IGNORE INTO payment_attempts (order_id, midtrans_order_id, snap_token, redirect_url, transaction_id, status)
SELECT order_id, midtrans_order_id, snap_token, redirect_url, transaction_id, status
FROM payments WHERE midtrans_order_id IS NOT NULL;
