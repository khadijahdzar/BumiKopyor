1. dotnet new webapi --use-controllers -n BumiKopyor.Api 
menggunakan pola Controller agar struktur backend lebih terorganisasi dan mudah dikembangkan (harus cd backend dulu).

2. cd BumiKopyor.Api lalu dotnet run

Pembuatan Login:
cek role http://localhost:5263/api/auth/me
cd backend/bumikopyor.api
1. dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer --version 10.0.15
    tapi krena trouble security jadi:
    dotnet add package Microsoft.Bcl.Cryptography --version 10.0.16
2. dotnet user-secrets init

1. dotnet user-secrets set "Jwt:Key" "$jwtKey"
2. dotnet user-secrets set "Jwt:Issuer" "BumiKopyor.Api"
3. dotnet user-secrets set "Jwt:Audience" "BumiKopyor.Frontend"
4. dotnet user-secrets set "AdminAuth:Email" "admin@bumikopyor.local"
5. dotnet user-secrets set "AdminAuth:Password" "**********"

Google Login backend:
1. dotnet user-secrets set "Google:ClientId" "<Google OAuth Client ID>"
2. dotnet user-secrets set "Google:AdminEmails" "admin1@example.com,admin2@example.com"

Set `Google:ClientId` to the OAuth client ID used by the frontend and `Google:AdminEmails` to a comma-separated allowlist of administrator emails. Google ID tokens are verified by the backend before issuing a session; only verified emails in this list receive the admin role. For deployment, use environment variables `Google__ClientId` and `Google__AdminEmails` instead of committing credentials or administrator configuration.


List yang clear
1. frontend/src/components/ProductCard.jsx

2. // frontend/src/pages/CatalogPage.jsx
- product ke backend/BumiKopyor.Api/Controllers/ProductsController.cs

- Pencarian produk
- Filter kategori
- Pengurutan
- Pagination
- Detail produk berdasarkan ID Endpoint GET /api/products/{id}

- CRUD produk	Belum ada	Endpoint tambah, ubah, hapus produk Status:otw ??

3. Tahap 1 — Fondasi 

- Autentikasi admin.
- JWT dan HttpOnly Cookie.
- Proteksi endpoint admin.
- CRUD produk.
- Mempertahankan 40 produk. Clear


Tahap 2 — Operasional 

- Manajemen pesanan.    Tunggu DB
- Manajemen mitra.      (PATCH http://localhost:5263/api/partners/{id}/status)
- Dashboard statistik.  Perlu penyempurnaa dengan db
- Grafik penjualan.     Perlu penyempurnaa dengan db

Tahap 3 — Penyempurnaan

- CRUD edukasi.
- Status publikasi.
- Penyempurnaan validasi.
- Pengujian seluruh modul.
===========================================================================
1. CRUD Edukasi
Sudash dikerjakan

Kondisi kode sekarang:
- Artikel berasal dari educationArticles di adminData.js.
- Tombol Tambah Konten masih disabled.
- Tombol Edit masih disabled.
- Belum ada fungsi hapus artikel.
- Belum ada pengambilan atau penyimpanan artikel melalui API.
Rencana:
1. Tentukan model artikel edukasi di backend.
2. Buat endpoint GET untuk mengambil artikel.
3. Buat endpoint POST untuk menambah artikel.
4. Buat endpoint PUT untuk mengedit artikel.
5. Buat endpoint DELETE untuk menghapus artikel.
6. Hubungkan halaman admin edukasi ke API.

2. Status Publikasi
Sudah dikerjakan
1. Admin bisa menyimpan artikel sebagai Draft.
2. Admin bisa menerbitkan artikel.
3. Admin bisa mengubah artikel Terbit kembali menjadi Draft.
4. Artikel Draft tidak muncul di halaman edukasi publik.
5. Artikel Terbit dapat ditampilkan kepada pengunjung.

3. Penyempurnaan Validasi
Sudah dikerjakan

- Validasi judul dan isi artikel agar tidak kosong.
- Validasi harga produk agar tidak negatif.
- Validasi status produk dan mitra agar hanya menerima nilai yang diizinkan.
- Validasi request dari frontend melalui DTO.
- Pastikan endpoint admin hanya bisa digunakan oleh admin yang terautentikasi.
- Berikan pesan error yang jelas jika data tidak valid.

4. Pengujian Seluruh Modul
Belum dilakukan menyeluruh!!

Rencana:
- Uji login dan logout admin.
- Uji proteksi endpoint admin.
- Uji CRUD produk.
- Uji manajemen mitra.
- Uji CRUD edukasi dan publikasi.
- Uji dashboard dan grafik setelah integrasi database.
- Uji validasi dan respons error.
===========================================================================

4. login
cd C:\project_web\AspNet\BumiKopyor\backend\BumiKopyor.Api
dotnet add package Google.Apis.Auth --version 1.79.0
dotnet user-secrets set "Google:ClientId" "CLIENT_ID_KAMU.apps.googleusercontent.com"
<!-- frontend/.env.local isi  dengan -->
VITE_GOOGLE_CLIENT_ID=ISI_GOOGLE_CLIENT_ID_DI_SINI

5. profile,login,nav bar,checkout ,payment