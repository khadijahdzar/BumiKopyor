# BumiKopyor

## Menjalankan aplikasi lokal

1. Pastikan MongoDB berjalan dan gunakan database `bumikopyor`.
2. Dari `backend/BumiKopyor.Api`, jalankan `dotnet user-secrets init` satu kali.
3. Di PowerShell (bukan `cmd.exe`), buat JWT key acak lalu isi konfigurasi lokal:

   ```powershell
   $bytes = New-Object byte[] 48
   $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
   $rng.GetBytes($bytes)
   $rng.Dispose()
   $jwtKey = [Convert]::ToBase64String($bytes)
   dotnet user-secrets set "Jwt:Key" $jwtKey
   dotnet user-secrets set "Jwt:Issuer" "BumiKopyor.Api"
   dotnet user-secrets set "Jwt:Audience" "BumiKopyor.Frontend"
   dotnet user-secrets set "Google:ClientId" "<Google-OAuth-Client-ID>"
   dotnet user-secrets set "Google:AdminEmails" "admin1@example.com,admin2@example.com"
   dotnet user-secrets set "Midtrans:ServerKey" "<Midtrans-server-key>"
   ```

   Untuk produksi gunakan environment variables atau secret manager; jangan simpan secret di Git.
4. Dari folder backend jalankan `dotnet run --launch-profile http`.
5. Salin `frontend/.env.example` menjadi `frontend/.env`, isi `VITE_GOOGLE_CLIENT_ID`, lalu dari folder `frontend` jalankan `npm install` dan `npm run dev`.

Backend memakai `Frontend:BaseUrl` untuk URL kembali dari Midtrans dan `Cors:Origins` untuk origin frontend. Nilai development default adalah `http://localhost:5173`; atur `Frontend__BaseUrl` dan `Cors__Origins__0` untuk deployment. `VITE_API_BASE_URL` harus menunjuk ke URL backend.

## Sumber data dan seed awal

- Produk publik/admin: collection MongoDB `products`, melalui `/api/products` dan `/api/products/admin`. Kategori disimpan sebagai nilai pada setiap produk dan filter kategori dibuat dari data produk.
- Artikel publik/admin: collection `education_articles`; hanya artikel berstatus `Terbit` muncul di halaman publik.
- Kebun publik: mitra berstatus `Terverifikasi` dari collection `partners`; admin mengelola data dan status melalui `/api/partners`.
- Pesanan: collection `PaymentOrders`; checkout mengambil harga produk dari MongoDB dan status pembayaran diverifikasi melalui Midtrans.
- Profil, alamat, dan riwayat akun menggunakan endpoint autentikasi/pembayaran yang dilindungi cookie JWT.

Saat backend mulai, `DatabaseSeeder` hanya mengisi collection `products`, `education_articles`, atau `partners` yang masih kosong. Collection yang sudah berisi dokumen dilewati; seeder tidak menghapus atau menimpa data. Data awal produk dan artikel merupakan konten contoh yang perlu ditinjau sebelum digunakan untuk transaksi atau panduan resmi.

Delapan kebun yang tersedia dari data lama di repository dimasukkan sebagai data awal dengan koordinat/jumlah pohon sebelumnya dan nomor kontak yang diberikan. Data yang diberikan baru mencakup tujuh entri; empat lokasi tambahan untuk mencapai target dua belas tidak dibuat-buat. Lengkapi lokasi yang belum tersedia melalui halaman Admin setelah data faktual diverifikasi.
