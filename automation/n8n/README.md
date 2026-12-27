# Workflow n8n

Jalankan `docker compose up -d --build`, lalu buka http://localhost:5678 dan buat akun pemilik n8n lokal. Impor workflow melalui **Add workflow → Import from File**:

- `catalog-sample.json`: alur manual membaca `sample-products.xlsx` yang dipasang ke kontainer n8n. Jalankan untuk menguji pembacaan Excel, koneksi API, dan upsert.
- `orders-google-sheets.json`: menerima webhook dari API saat pesanan berubah, mengambil data dari `GET /api/internal/orders`, lalu memperbarui Google Sheets. Tutorialnya ada di `Readme.md` di folder utama.

Format Excel ada pada `sample-products.xlsx` dengan kolom `sku`, `name`, `price`, dan `isActive`. `price` adalah bilangan bulat rupiah; `isActive` dapat berupa `TRUE`/`FALSE` atau `1`/`0`. SKU yang sama diperbarui; SKU lain tidak dihapus. Impor gagal seluruhnya jika ada baris tidak valid atau SKU duplikat.

Workflow menggunakan `INTERNAL_API_KEY` dari lingkungan kontainer n8n untuk memanggil `http://api:3001/api/internal/products/import`. Jika n8n dijalankan di luar Compose, ubah URL API dan atur variabel tersebut. Ubah kunci pada `.env` sebelum menggunakan lingkungan bersama.

Setiap impor yang sampai ke API, berhasil maupun gagal, tercatat di `import_logs` dan terlihat di halaman admin **Sinkronisasi** beserta alasannya. Kegagalan sebelum itu, misalnya file tidak terbaca, hanya terlihat di tab **Executions** n8n.
