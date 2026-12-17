# Rencana Hosting BumiKopyor

## Tujuan

Membuat website BumiKopyor dapat diakses secara publik tanpa bergantung
pada laptop pengguna, dengan target biaya hosting Rp0 untuk kebutuhan
awal dan skala kurang dari 100 pengguna.

## Arsitektur Hosting

``` text
Pengunjung
    |
    v
Cloudflare Pages
Frontend: React 19 + Vite 8
    |
    v
Render Free
Backend: ASP.NET Core Web API (.NET 10)
    |
    v
MongoDB Atlas M0
Database: bumikopyor
```

GitHub digunakan sebagai repository source code dan sumber deployment
untuk layanan hosting.

## Layanan yang Digunakan

  Layanan            Fungsi                                 Status
  ------------------ -------------------------------------- -----------------------
  Cloudflare Pages   Hosting frontend React + Vite          Belum deploy
  Render Free        Hosting backend ASP.NET Core .NET 10   Belum deploy
  MongoDB Atlas M0   Database MongoDB cloud                 Berhasil dimigrasikan
  GitHub             Repository source code                 Sudah tersedia

## Urutan Pengerjaan

1.  **Migrasi MongoDB ke Atlas**
    -   Memindahkan database lokal `bumikopyor` ke MongoDB Atlas.
    -   Memastikan seluruh collection dan dokumen berhasil dipulihkan.
    -   Status: selesai, 48 dokumen berhasil dipulihkan tanpa kegagalan.
2.  **Menyiapkan Dockerfile**
    -   Membuat Dockerfile untuk backend ASP.NET Core .NET 10.
    -   Status: sudah dibuat di `backend/BumiKopyor.Api/Dockerfile`.
3.  **Deploy backend ke Render**
    -   Menghubungkan repository GitHub.
    -   Menggunakan Dockerfile sebagai konfigurasi build dan runtime.
    -   Menyiapkan environment variables yang diperlukan.
    -   Menghubungkan backend ke MongoDB Atlas.
4.  **Pengujian backend**
    -   Memastikan service berhasil berjalan.
    -   Memastikan koneksi ke MongoDB Atlas berfungsi.
    -   Memeriksa endpoint API yang diperlukan.
5.  **Deploy frontend ke Cloudflare Pages**
    -   Menghubungkan repository GitHub.
    -   Mengatur direktori proyek frontend.
    -   Menjalankan build React + Vite.
    -   Mengatur alamat API backend production.
6.  **Integrasi frontend dan backend**
    -   Memastikan API URL production benar.
    -   Mengonfigurasi CORS untuk domain frontend.
    -   Menguji autentikasi, cookie, dan perlindungan CSRF.
    -   Memastikan Google OAuth menggunakan origin dan redirect
        configuration yang sesuai.
7.  **Pengujian akhir**
    -   Login administrator.
    -   Google Login.
    -   Registrasi dan login pengguna.
    -   Pengambilan data produk dan artikel.
    -   Profil pengguna.
    -   Alur pembayaran dan notifikasi Midtrans.

## Estimasi Biaya

  Layanan                             Target biaya
  -------------------------------- ---------------
  Cloudflare Pages Free                        Rp0
  Render Free                                  Rp0
  MongoDB Atlas M0                             Rp0
  GitHub                                       Rp0
  **Total target biaya hosting**     **Rp0/bulan**

Biaya aktual dan batas paket gratis mengikuti ketentuan masing-masing
penyedia. Render Free dapat mengalami cold start setelah periode tidak
aktif. Biaya transaksi Midtrans, jika ada, tidak termasuk dalam estimasi
hosting.

## Catatan Teknis dan Keamanan

-   Website harus tetap dapat diakses ketika laptop pengguna mati.
-   Jangan menyimpan password, API key, JWT secret, atau MongoDB
    connection string di repository publik.
-   Simpan konfigurasi rahasia melalui environment variables pada
    layanan hosting.
-   Jangan mengubah kode aplikasi tanpa audit dan persetujuan terlebih
    dahulu.
-   Sebelum mengubah CORS, cookie, CSRF, atau autentikasi, periksa alur
    frontend dan backend secara menyeluruh.
-   Jangan menghapus database lokal maupun folder backup sampai
    deployment dan pengujian database cloud berhasil.
-   Paket gratis memiliki batas kapasitas, penggunaan, dan ketersediaan.
    Kesesuaian untuk kebutuhan produksi harus dievaluasi setelah
    pengujian.

## Target Akhir

BumiKopyor dapat diakses secara publik melalui frontend Cloudflare
Pages, backend berjalan di Render, dan data tersimpan di MongoDB Atlas.
Seluruh layanan hosting awal ditargetkan menggunakan paket gratis dan
tidak bergantung pada laptop pengguna.
