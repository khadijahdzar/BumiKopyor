1. dotnet new webapi --use-controllers -n BumiKopyor.Api 
menggunakan pola Controller agar struktur backend lebih terorganisasi dan mudah dikembangkan (harus cd backend dulu).

2. cd BumiKopyor.Api lalu dotnet run

Pembuatan Login:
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
- Mempertahankan 40 produk.


Tahap 2 — Operasional 

- Manajemen pesanan.
- Manajemen mitra.
- Dashboard statistik.
- Grafik penjualan.

Tahap 3 — Penyempurnaan
Prioritas menengah

- CRUD edukasi.
- Status publikasi.
- Penyempurnaan validasi.
- Pengujian seluruh modul.