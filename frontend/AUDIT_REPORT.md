# Laporan Audit Frontend BumiKopyor

## 1. Ringkasan Kesehatan Project

Project berisi frontend React/Vite saja; tidak ditemukan backend atau API. Sebelum audit, lint gagal, checkout dapat memberi kesan pesanan berhasil tanpa transaksi server, beberapa interaksi/route tidak berfungsi, data artikel dan formatter harga terduplikasi, dan build menghasilkan satu chunk JavaScript sekitar 668 kB.

Setelah perbaikan, lint dan build lulus, route publik utama memiliki halaman tujuan/404, checkout tidak lagi menghapus keranjang atau memberi pesan sukses palsu, navigasi mobile dan pergantian produk diuji, serta pemuatan halaman dipecah per route. Frontend masih menggunakan fixture lokal dan belum siap menjalankan transaksi atau autentikasi produksi tanpa backend.

## 2. Temuan Audit

| No. | File | Masalah | Prioritas | Status |
|---:|---|---|:---:|---|
| 1 | `src/pages/CheckoutPage.jsx` | Checkout mengesankan pesanan sukses dan mengosongkan keranjang tanpa konfirmasi transaksi server. | P1 | Diperbaiki; tampilkan peringatan, keranjang dipertahankan. |
| 2 | `src/components/ProductCard.jsx` | Tombol wishlist berada di dalam link produk dan tidak melakukan aksi nyata. | P1 | Diperbaiki; kontrol dipisahkan dan dinonaktifkan sampai tersedia. |
| 3 | `src/components/Navbar.jsx` | Perubahan route memicu setState dalam effect; hamburger mobile juga menduplikasi bottom bar. | P1 | Diperbaiki; hamburger mobile dihapus, bottom bar dan navigasi desktop dipertahankan. |
| 4 | `src/pages/ProductDetailPage.jsx` | Kuantitas bisa terbawa saat komponen digunakan untuk produk berbeda. | P2 | Diperbaiki; state di-reset berdasarkan ID produk. |
| 5 | `src/App.jsx`, `src/pages/NotFoundPage.jsx` | Route tak dikenal tidak menampilkan halaman 404; alias `/register` tidak tersedia. | P2 | Diperbaiki. |
| 6 | Halaman produk, keranjang, checkout, dan admin | Formatter Rupiah identik diduplikasi. | P3 | Disatukan di `src/utils/formatCurrency.js`. |
| 7 | `src/pages/EdukasiPage.jsx`, `src/pages/EdukasiDetailPage.jsx` | Metadata artikel publik diduplikasi di dua array. | P2 | Disatukan di `src/data/educationArticles.js`. |
| 8 | `src/components/Footer.jsx` | Link layanan mengarah ke fragment yang tidak ada; dokumen legal belum tersedia. | P2 | Link layanan diarahkan ke route yang ada; link legal ditampilkan non-interaktif sampai kontennya disediakan. |
| 9 | `src/index.css` | Rule global membuat tombol disabled tetap memakai cursor pointer. | P2 | Diperbaiki; tombol disabled memakai cursor `not-allowed`. |
| 10 | `src/App.jsx` | Import seluruh halaman membuat bundle awal terlalu besar. | P2 | Diperbaiki dengan lazy loading per halaman dan fallback Suspense. |
| 11 | `src/components/Header.jsx` | Komponen legacy tidak digunakan, memiliki route `/mitra` yang tidak tersedia, serta kontrol keranjang/akun tanpa aksi. | P3 | Dihapus setelah dipastikan tidak memiliki import; navbar aktif tetap dipertahankan. |
| 12 | `public/assets/section-melayang.png` | Aset gambar hero sekitar 1,52 MB dan berpotensi memperlambat pemuatan awal. | P2 | Belum diubah; perlu persetujuan visual/sumber aset sebelum optimasi lossy. |
| 13 | Fixture produk, pesanan, mitra, artikel, kebun, dan dashboard | Data masih statis; aksi administratif dan checkout belum terhubung ke server. | P1 | Belum dapat diselesaikan dalam lingkup frontend-only; titik integrasi diberi komentar. |
| 14 | `src/components/RequireAdmin.jsx`, `src/context/AuthContext.jsx` | Guard/role pada frontend bukan otorisasi keamanan; sesi publik masih demo dalam memori. | P1 | Tidak diubah menjadi backend; persyaratan verifikasi server dicatat sebagai TODO. |
| 15 | Footer dan aset publik | Dokumen Privasi/Syarat belum memiliki halaman; dua aset edukasi tidak direferensikan (`peluang-usaha-kopyor-umkm.jpeg`, `rantai-dingin-sampai-ke-pembeli.jpeg`). | P3 | Dicatat dan dipertahankan; konten/aset tidak dihapus atau dikarang. |
| 16 | `src/pages/CheckoutPage.jsx`, `src/components/PaymentMethodSelector.jsx` | UI metode pembayaran belum memiliki pilihan bank VA, detail QRIS/e-wallet/kartu, atau status COD yang aman. | P2 | Ditambahkan sebagai UI frontend-only; tidak menghubungi Midtrans atau membuat pesanan. |
| 17 | `src/pages/PaymentResultPage.jsx` | Belum ada tampilan hasil transaksi untuk status pending/gagal/kedaluwarsa/COD. | P2 | Ditambahkan sebagai pratinjau simulasi development; route normal tidak mengklaim transaksi. |

Tidak ditemukan masalah P0. Penilaian prioritas adalah dampak frontend dan kesiapan produksi; P1 backend-readiness bukan klaim bahwa terdapat endpoint backend yang rentan.

## 3. Perbaikan yang Diterapkan

- Mencegah checkout memberi kesan transaksi berhasil atau menghapus keranjang sebelum ada konfirmasi backend.
- Menambahkan pilihan tampilan Virtual Account (BCA/Mandiri/BNI/BRI), QRIS tanpa QR palsu, e-wallet, kartu tanpa input data sensitif, dan COD dengan status area yang belum terverifikasi.
- CTA `Bayar Sekarang`/`Buat Pesanan` menyesuaikan metode; klik hanya menampilkan pesan bahwa tidak ada transaksi yang dibuat.
- Menambahkan halaman hasil untuk status berhasil, konfirmasi, menunggu, gagal, kedaluwarsa, dan COD yang hanya dapat dipratinjau sebagai simulasi development.
- Menghapus hamburger mobile, mempertahankan bottom bar, dan menempatkan CTA checkout di atas navigasi bawah.
- Menandai alamat, ongkir, dan biaya checkout sebagai contoh frontend; formulir alamat menyatakan perubahan belum tersimpan ke backend.
- Memperbaiki interaksi wishlist bersarang dan reset kuantitas produk; menyederhanakan navigasi mobile agar menggunakan bottom bar tanpa hamburger.
- Menambahkan fallback 404 serta alias `/register`.
- Menyatukan formatter mata uang dan sumber data artikel publik.
- Membuat pemuatan halaman berbasis route; build menghasilkan chunk terbesar 423,28 kB (142,24 kB gzip), di bawah ambang peringatan Vite 500 kB.
- Memperbaiki cursor tombol disabled dan link footer yang dapat diarahkan secara aman.
- Menambahkan komentar integrasi backend yang spesifik serta memperbarui README dengan batasan data, autentikasi, checkout, peta, dan route.
- Menghapus komponen `Header.jsx` yang tidak digunakan dan tidak memiliki aksi/route valid.

## 4. Temuan Kode Duplikat

- Formatter Rupiah yang berulang disatukan ke `src/utils/formatCurrency.js` dan digunakan pada enam tampilan katalog/detail, keranjang, checkout, ringkasan admin, dan pesanan.
- Data daftar dan isi detail artikel sekarang berasal dari `src/data/educationArticles.js`.
- Komponen `Header.jsx` adalah komponen navigasi legacy yang tidak direferensikan; dihapus, bukan disatukan dengan `Navbar` aktif.
- Tidak ada penggabungan fungsi lain yang hanya tampak serupa tanpa bukti kebutuhan yang sama.

## 5. Cakupan Komentar `BACKEND TODO`

Komentar backend telah ditambahkan atau diperjelas di titik integrasi nyata pada:

- Halaman publik: beranda/statistik, katalog dan data produk, kartu produk/wishlist, detail produk, keranjang, checkout/alamat/ongkir/total, pilihan Midtrans dan COD, Snap Token, autentikasi dan registrasi, kebun/peta/koordinat, daftar dan detail edukasi.
- Dashboard admin: statistik dan grafik, data produk serta upload gambar, pesanan/pembayaran/pengiriman/ekspor, pengajuan dan keputusan verifikasi mitra, CMS artikel/draft/publikasi/thumbnail.
- Kesiapan keamanan/pembayaran: verifikasi sesi dan role oleh server, endpoint admin yang terlindungi, validasi input/transaksi di server, Snap Token dan status pembayaran otoritatif, callback, serta larangan mengekspos Server Key.

Komentar tidak menyiratkan bahwa API, database, upload, atau transaksi telah dibuat. Filter dan pencarian yang saat ini hanya mengolah fixture lokal tidak diubah menjadi operasi database semu.

## 6. Masalah yang Masih Terbuka

- Checkout, cart persisten, wishlist aktif, profil pengguna, autentikasi nyata, role admin, mutasi produk/pesanan/mitra/CMS, upload, pagination server, dan loading/error state API memerlukan backend.
- Akses halaman admin hanya diuji dari sisi guard: tanpa sesi admin terverifikasi semua route admin dialihkan ke `/admin/masuk`. Tampilan kelima halaman admin tidak dapat diuji dengan sesi admin nyata tanpa backend.
- Link Privasi dan Syarat menunggu konten legal yang disetujui sebelum diberi tujuan navigasi.
- Gambar hero sekitar 1,52 MB dan dua aset yang tidak direferensikan masih ada. Aset tidak dihapus atau dikonversi tanpa konfirmasi desain.
- Peta memakai OpenStreetMap eksternal dan belum memiliki koordinat kebun individual. Saat navigasi uji yang cepat, sebagian request iframe dibatalkan; kestabilan jaringan layanan eksternal tidak dapat dijamin.
- Login publik masih demo lokal sesuai batasan untuk tidak mengganti sistem autentikasi existing.
- COD belum dapat diverifikasi pada build produksi; pilihan “tersedia/tidak tersedia” hanya muncul sebagai simulasi development. Midtrans belum mempunyai SDK, Snap Token, order, atau callback nyata.
- Tidak tersedia test runner otomatis dalam package scripts; pengujian interaksi dilakukan melalui browser.

## 7. Kesiapan Backend

Implementasi frontend telah memberi titik integrasi untuk katalog dan stok, cart, checkout/alamat/ongkir/pembayaran, autentikasi, statistik dashboard, pengelolaan produk, pesanan, verifikasi mitra, CMS, upload media, analitik artikel, dan koordinat peta. Pekerjaan backend wajib mencakup validasi server, transaksi idempoten, autentikasi/otorisasi admin, proteksi endpoint, penyimpanan aman, serta error/loading contract sebelum fitur tersebut digunakan untuk data nyata.

Frontend route guard hanya kontrol navigasi/UX dan tidak boleh dianggap sebagai kontrol akses keamanan.

## 8. Hasil Pengujian

| Pemeriksaan | Status | Hasil |
|---|---|---|
| ESLint (`npm run lint`) | PASSED | Tidak ada error. |
| Vite production build (`npm run build`) | PASSED | Build berhasil; chunk terbesar 423,28 kB, tanpa peringatan chunk >500 kB. |
| `git diff --check` | PASSED | Tidak ada whitespace error. |
| Route dan smoke test browser | PASSED | Beranda, katalog, detail produk, cart, login/daftar, kebun, edukasi/detail, 404, dan redirect admin diperiksa. |
| Proteksi route admin | PASSED | `/admin`, produk, mitra, pesanan, dan edukasi dialihkan ke `/admin/masuk` tanpa admin terverifikasi. |
| Checkout dan cart | PASSED | Metode/bank/e-wallet dapat dipilih; COD unknown/unavailable diblokir; klik online/COD tidak membuat transaksi; QR dan input kartu palsu tidak ada. |
| Status pembayaran | PASSED | Pratinjau success, confirming, pending, failed, expired, dan COD dibuat menampilkan label simulasi; route normal menyatakan belum ada transaksi. |
| Navigasi mobile | PASSED | Tidak ada hamburger; bottom bar tetap terlihat; CTA sticky berada di atas bottom bar. Navigasi desktop tetap tampil. |
| Responsive/overflow | PASSED | 30 kombinasi route × viewport 390, 768, dan 1280 px tidak menunjukkan horizontal overflow; checkout berisi produk diuji pada ketiga lebar tersebut. CTA mobile berhenti di atas bottom bar. |
| Referensi aset | PASSED | 12 referensi `/assets/`; tidak ditemukan path hilang. Dua aset publik tidak direferensikan dan dipertahankan. |
| Kredensial Midtrans di source | PASSED | Tidak ditemukan Server Key, token dummy, atau pola kredensial dalam source. |
| Tampilan admin dengan sesi admin nyata | BLOCKED | Tidak ada backend atau sesi admin yang terverifikasi. |
| Legal pages, API loading/error, dan jaringan eksternal peta | NOT TESTED / BLOCKED | Konten legal belum tersedia; API tidak ada; peta bergantung pada layanan/jaringan eksternal. |

Tidak ada klaim bahwa seluruh interaksi admin atau transaksi produksi telah diuji.

## 9. File yang Dimodifikasi

- Dokumentasi: `README.md`, `AUDIT_REPORT.md`.
- Routing/layout/navigation: `src/App.jsx`, `src/App.css`, `src/components/AdminNavigation.jsx`, `src/components/Footer.jsx`, `src/components/Header.jsx` (dihapus), `src/components/Layout.jsx`, `src/components/Navbar.jsx`, `src/components/PaymentMethodSelector.jsx`, `src/components/RequireAdmin.jsx`.
- Context dan utilitas: `src/context/AuthContext.jsx`, `src/context/CartContext.jsx`, `src/utils/formatCurrency.js` (baru).
- Data: `src/data/adminData.js`, `src/data/educationArticles.js` (baru), `src/data/products.js`.
- Styling: `src/index.css`.
- Halaman publik: `src/pages/CartPage.jsx`, `src/pages/CheckoutPage.jsx`, `src/pages/PaymentResultPage.jsx`, `src/pages/EdukasiDetailPage.jsx`, `src/pages/EdukasiPage.jsx`, `src/pages/HomePage.jsx`, `src/pages/KebunPage.jsx`, `src/pages/LoginPage.jsx`, `src/pages/ProductDetailPage.jsx`, `src/pages/RegisterPage.jsx`, `src/pages/NotFoundPage.jsx` (baru).
- Halaman admin: `src/pages/AdminLoginPage.jsx`, `src/pages/AdminPage.jsx`, `src/pages/admin/AdminEdukasiPage.jsx`, `src/pages/admin/AdminMitraPage.jsx`, `src/pages/admin/AdminPesananPage.jsx`, `src/pages/admin/AdminProdukPage.jsx`.
