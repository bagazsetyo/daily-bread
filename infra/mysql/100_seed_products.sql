-- Seeder produk contoh. Dijalankan setelah semua migrasi 0xx.
-- Fotonya ada di apps/web/public/images/products, jadi tetap ada walau database dibuat ulang.
-- Aman dijalankan berulang: produk yang sudah ada tidak diubah, hanya foto yang kosong yang diisi.
INSERT INTO products (sku, name, price, image_url, is_active) VALUES
  ('BR001', 'Butter Croissant', 15000, '/images/products/BR001.webp', TRUE),
  ('BR002', 'Chocolate Bread', 12000, '/images/products/BR002.webp', TRUE),
  ('BR003', 'Cinnamon Roll', 18000, '/images/products/BR003.webp', TRUE),
  ('BR004', 'Glazed Donut', 8000, '/images/products/BR004.webp', TRUE),
  ('BR005', 'French Baguette', 22000, '/images/products/BR005.webp', TRUE),
  ('BR006', 'Country Sourdough', 45000, '/images/products/BR006.webp', TRUE),
  ('BR007', 'Blueberry Muffin', 16000, '/images/products/BR007.webp', TRUE),
  ('BR008', 'Raisin Danish', 17000, '/images/products/BR008.webp', TRUE)
ON DUPLICATE KEY UPDATE image_url = COALESCE(products.image_url, VALUES(image_url));
