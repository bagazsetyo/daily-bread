ALTER TABLE orders
  ADD COLUMN fulfillment_status VARCHAR(32) NOT NULL DEFAULT 'awaiting_payment' AFTER status;

ALTER TABLE payments
  ADD COLUMN gateway VARCHAR(32) NOT NULL DEFAULT 'manual' AFTER status,
  ADD COLUMN midtrans_order_id VARCHAR(100) NULL AFTER gateway,
  ADD COLUMN snap_token VARCHAR(255) NULL AFTER midtrans_order_id,
  ADD COLUMN redirect_url TEXT NULL AFTER snap_token,
  ADD COLUMN transaction_id VARCHAR(100) NULL AFTER redirect_url,
  ADD UNIQUE KEY uq_payments_midtrans_order_id (midtrans_order_id);

UPDATE orders
SET fulfillment_status = CASE WHEN status = 'paid' THEN 'confirmed' ELSE 'awaiting_payment' END;

CREATE TABLE IF NOT EXISTS order_status_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  status VARCHAR(32) NOT NULL,
  note VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_status_history_order FOREIGN KEY (order_id) REFERENCES orders(id),
  INDEX idx_order_status_history_order_created (order_id, created_at)
);

INSERT INTO order_status_history (order_id, status, note, created_at)
SELECT id, fulfillment_status, 'Status awal saat riwayat pengiriman dibuat', created_at FROM orders;
