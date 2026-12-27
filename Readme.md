# Daily Bread

Daily Bread adalah toko roti online. Pelanggan bisa memilih roti, membayar secara online lewat Midtrans, lalu memantau pesanannya sampai selesai. Admin mengelola produk dan status pesanan dari dashboard, dan data pesanan otomatis tersalin ke Google Sheets lewat n8n.

![Halaman utama Daily Bread](assets/daily-bread.png)

**[Tonton video demo](https://drive.google.com/file/d/1W81mM5veFMAqqLIz_0cCyfoAxRggRe95/view?usp=sharing)**

## Fitur

**Pelanggan**

- Melihat katalog dan mengatur keranjang, tanpa perlu membuat akun.
- Checkout dan membayar lewat Midtrans.
- Memantau status pesanan, dari menunggu pembayaran sampai selesai.

**Admin**

- Melihat ringkasan toko di dashboard.
- Menambah, mengubah, dan menonaktifkan produk, termasuk upload foto.
- Mengubah status pesanan dan melihat riwayatnya.
- Melihat riwayat impor katalog, serta menyalakan atau mematikan sinkron ke Google Sheets.

**Otomatisasi (n8n)**

- Menyalin pesanan ke Google Sheets setiap ada pesanan baru, pembayaran, atau perubahan status.
- Mengimpor katalog produk dari file Excel.

## Arsitektur

```mermaid
flowchart LR
  Web["Web<br/>React"] <--> API["API<br/>Express"]
  API <--> DB[("MySQL")]
  API <--> Midtrans["Midtrans"]
  API <--> N8N["n8n"]
  N8N --> Sheets["Google Sheets"]
```

| Bagian | Teknologi | Tugas |
| --- | --- | --- |
| Web | React, TypeScript, Vite, Ant Design | Halaman toko dan admin |
| API | Express, TypeScript, Zod | Aturan bisnis, login admin, dan pembayaran |
| Database | MySQL | Menyimpan produk, pesanan, dan pembayaran |
| Otomatisasi | n8n | Menghubungkan API dengan Google Sheets dan Excel |

Semua bagian ini berjalan dengan Docker Compose. Saat pesanan dibayar, Midtrans mengirim notifikasi ke API. API mengecek ulang status pembayarannya ke Midtrans, memperbarui pesanan, lalu memberi tahu n8n untuk menyalin datanya ke Google Sheets.

Kode API dibagi per fitur di `apps/api/src/modules`, dengan alur routes → controller → service → repository.

## Cara install

Yang dibutuhkan: [Docker Desktop](https://www.docker.com/products/docker-desktop/) dalam keadaan menyala.

1. Buka terminal di folder proyek, lalu salin file konfigurasi:

   ```sh
   cp .env.example .env
   ```

2. Jalankan semua layanan. Pertama kali bisa memakan waktu beberapa menit:

   ```sh
   docker compose up -d --build
   ```

3. Buka di browser:

   | Halaman | Alamat |
   | --- | --- |
   | Toko | http://localhost:3000 |
   | Admin | http://localhost:3000/admin |
   | n8n | http://localhost:5678 |

   Login admin memakai `ADMIN_USERNAME` dan `ADMIN_PASSWORD` di `.env`.

Untuk mematikan, jalankan `docker compose down`. Data tetap tersimpan.

Untuk mengulang database dari awal, jalankan `npm run db:fresh -- --yes` (perlu Node.js). Semua pesanan dan produk tambahan terhapus, lalu produk bawaan beserta fotonya diisi lagi.

### Mengaktifkan pembayaran Midtrans

Tanpa langkah ini, toko tetap bisa dibuka tetapi pesanan tidak bisa dibayar.

1. Buka dashboard [Midtrans](https://dashboard.sandbox.midtrans.com) mode **Sandbox** dan salin **Server Key**.
2. Isi `MIDTRANS_SERVER_KEY` di `.env`, lalu jalankan `docker compose up -d`.
3. Agar status lunas masuk otomatis, Midtrans harus bisa menjangkau komputermu. Pasang [ngrok](https://ngrok.com/download), hubungkan ke akunmu, lalu jalankan dari folder proyek:

   ```sh
   ngrok http 3001 --traffic-policy-file infra/ngrok/midtrans-only.yml
   ```

4. Di Midtrans, isi **Payment Notification URL** dengan alamat dari ngrok:

   ```text
   https://ALAMAT-NGROK/api/payments/midtrans/notification
   ```

5. Buat pesanan, lalu bayar lewat [simulator Midtrans](https://simulator.sandbox.midtrans.com).

## Konfigurasi n8n dan Google Sheets

Setelah diatur, pesanan baru, pembayaran, dan perubahan status otomatis masuk ke spreadsheet.

Referensi video: [How to connect Google Sheets to n8n](https://youtube.com/shorts/o19KCgrUPKY).

### 1. Siapkan akses Google

Buka [Google Cloud Console](https://console.cloud.google.com), lalu:

1. Buat project baru.
2. Di **APIs & Services → Library**, aktifkan **Google Sheets API** dan **Google Drive API**.
3. Di **OAuth consent screen**, pilih **External**.
4. Di **Audience → Test users**, tambahkan email Google yang akan dipakai login.
5. Di **Clients**, buat **OAuth client ID** tipe **Web application**, lalu isi **Authorized redirect URIs**:

   ```text
   http://localhost:5678/rest/oauth2-credential/callback
   ```

6. Simpan **Client ID** dan **Client Secret**. Jangan dibagikan.

### 2. Siapkan spreadsheet

1. Buat spreadsheet baru dan ubah nama tab di bawah menjadi `Pesanan`.
2. Isi baris pertama dengan judul berikut, satu judul per kolom dan sama persis:

   | ID | Tanggal | Pelanggan | Item | Total | Pembayaran | Status | Terakhir diubah | Link pesanan |
   | --- | --- | --- | --- | --- | --- | --- | --- | --- |

3. Salin ID spreadsheet dari alamatnya, yaitu bagian antara `/d/` dan `/edit`.

### 3. Hubungkan n8n

1. Buka http://localhost:5678 dan buat akun lokal.
2. Buat credential **Google Sheets OAuth2 API**, isi Client ID dan Client Secret, lalu klik **Sign in with Google**.
3. Buat workflow baru, pilih **Import from File**, lalu pilih `automation/n8n/orders-google-sheets.json`.
4. Di node **Save to Google Sheets**, pilih credential tadi dan isi **Document** dengan ID spreadsheet.
5. Periksa dua isian ini, karena n8n mengosongkannya setiap kali **Document** atau **Sheet** diganti:
   - **Column to match on**: `ID`
   - **Options → Cell Format**: **Let n8n format**
6. Klik **Execute workflow** dan cek spreadsheet.
7. Klik **Publish** (atau **Active**) agar sinkron otomatis berjalan.

Sinkron bisa dinyalakan atau dimatikan di halaman admin **Sinkronisasi**.

### Jika ada masalah

| Masalah | Solusi |
| --- | --- |
| `redirect_uri_mismatch` | Samakan redirect URI di Google dengan yang tampil di credential n8n. |
| `Error 403: access_denied` | Tambahkan email yang dipakai login sebagai **Test user**. |
| `Google Drive API has not been used` | Aktifkan **Google Drive API**, lalu tunggu beberapa menit. |
| `columns.matchingColumns is required` | Isi ulang dua isian di langkah 3.5. |
| Koneksi Google putus setelah 7 hari | Login ulang di credential n8n. Ini normal selama aplikasi Google berstatus **Testing**. |
| Data tidak masuk otomatis | Pastikan saklar **Sinkronisasi** menyala dan workflow aktif, lalu cek tab **Executions** di n8n. |
