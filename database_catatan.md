# Catatan Lengkap Integrasi MongoDB & Backend BumiKopyor

**Tanggal:** 16 Desember 2026  
**Database Target:** MongoDB (`mongodb://localhost:27017`, nama DB: `bumikopyor`)

---

## 1. Pasang Package & Setting Awal
1. **`backend/BumiKopyor.Api/BumiKopyor.Api.csproj`**
   - Kita pasangin driver resmi `MongoDB.Driver` versi `3.14.1` biar C# bisa ngobrol sama MongoDB.
2. **`backend/BumiKopyor.Api/appsettings.json`**
   - Nambahin alamat koneksi MongoDB dan nama databasenya (`bumikopyor`):
     ```json
     "MongoDB": {
       "ConnectionString": "mongodb://localhost:27017",
       "DatabaseName": "bumikopyor"
     }
     ```
3. **`backend/BumiKopyor.Api/Program.cs`**
   - Daftarin `MongoDbContext` sebagai Singleton biar semua controller bisa langsung pakai koneksi database yang sama.
   - Update komentar `PaymentOrderStore` yang tadinya cuma numpang di memori, sekarang udah resmi pakai MongoDB.

---

## 2. File Baru yang Dibikin
1. **`backend/BumiKopyor.Api/Services/MongoDbContext.cs`**
   - Ini "jembatan" utama ke database `bumikopyor`. Di dalamnya udah disiapin 5 koleksi:
     - `products` (buat data produk)
     - `education_articles` (buat artikel edukasi)
     - `partners` (buat data mitra kebun)
     - `payment_orders` (buat transaksi & riwayat pesanan)
     - `users` (buat akun & profil user)
2. **`backend/BumiKopyor.Api/models/User.cs`**
   - Bikin struktur data `User` (`Id`, `Name`, `Email`, `PasswordHash`, `Role`, `Phone`, `City`, `Bio`, `AvatarUrl`, `Addresses`, `CreatedAt`).
   - Bikin struktur `UserAddress` buat nyimpen daftar alamat pengiriman user.
   - Kasih `[BsonIgnoreExtraElements]` biar MongoDB nggak rewel soal field `_id`.
3. **`backend/BumiKopyor.Api/DTOs/UserRegisterRequest.cs`**
   - Aturan input pas user daftar akun (nama min 2 huruf, email wajib valid, password min 6 karakter).
4. **`backend/BumiKopyor.Api/DTOs/UserLoginRequest.cs`**
   - Aturan input pas user login pakai email & password.
5. **`backend/BumiKopyor.Api/DTOs/UserProfileUpdateRequest.cs`**
   - Paket data buat update profil, alamat pengiriman, sama ganti password (`ChangePasswordRequest`).

---

## 3. Modifikasi Model & Service
1. **`backend/BumiKopyor.Api/models/Product.cs`**, **`EducationArticle.cs`**, **`Partner.cs`**
   - Semuanya ditambahin `[BsonIgnoreExtraElements]` biar aman pas dibaca balik dari MongoDB.
2. **`backend/BumiKopyor.Api/Services/PaymentOrderStore.cs`**
   - Yang tadinya cuma pakai `ConcurrentDictionary` (hilang pas server mati), sekarang udah nyimpen permanen ke koleksi `payment_orders` di MongoDB.
   - `OrderId` dikasih unique index biar nggak ada order kembar.
   - Nambahin `UserId` dan `CustomerEmail` di `PaymentOrderRecord` biar ketahuan siapa yang pesan.
   - Nambahin `GetAll()` (buat admin) dan `GetByUser()` (buat riwayat pesanan user).

---

## 4. Modifikasi Controller Backend
1. **`ProductsController.cs` & `ProductsController.Payment.cs`**
   - Buang penyimpanan list sementara di memori.
   - Sambungin ke koleksi `products` di MongoDB.
   - Ada `EnsureSeeded()`: kalau koleksi `products` masih kosong, otomatis ngisi data awal produk.
   - Semua CRUD (`GET`, `GET /{id}`, `GET /admin`, `POST`, `PUT`, `PATCH /{id}/status`, `DELETE`) dan `FindProductForCheckout(id)` sekarang langsung ambil & simpan ke MongoDB.
2. **`EducationController.cs`**
   - Buang list sementara di memori, sambungin ke koleksi `education_articles` di MongoDB.
   - Ada `EnsureSeeded()` juga biar artikel awal otomatis masuk kalau masih kosong.
   - Semua CRUD artikel + ubah status `Terbit`/`Draft` langsung tembak ke MongoDB.
3. **`PartnersController.cs`**
   - Buang list sementara di memori, sambungin ke koleksi `partners` di MongoDB.
   - Pas admin verifikasi/tolak mitra (`PATCH /api/partners/{id}/status`), statusnya langsung berubah permanen di MongoDB.
   - Nambahin CRUD lengkap buat admin: `POST /api/partners`, `PUT /api/partners/{id}`, `DELETE /api/partners/{id}`.
4. **`PaymentsController.cs`**
   - Pas checkout (`POST /api/payments/create`), otomatis nyatet `UserId` & `CustomerEmail` dari user yang lagi login.
   - Nambahin `GET /api/payments/my-orders` biar user bisa lihat riwayat pesanannya sendiri.
   - Nambahin `GET /api/payments/admin` biar admin bisa lihat semua pesanan yang masuk.
5. **`AuthController.cs`**
   - Sambungin ke koleksi `users` di MongoDB (email dibikin unik biar nggak bisa daftar dobel).
   - Pasang `PasswordHasher<User>` biar password aman (nggak kesimpen polos).
   - Nambahin endpoint baru:
     - `POST /api/auth/register` — daftar akun baru + langsung login.
     - `POST /api/auth/login-user` — login pakai email & password.
     - `GET /api/auth/profile` — ambil data profil & alamat dari MongoDB.
     - `PUT /api/auth/profile` — simpan perubahan profil & alamat ke MongoDB.
     - `PUT /api/auth/password` — ganti password di MongoDB.

---

## 5. Modifikasi Frontend
1. **`frontend/src/pages/RegisterPage.jsx`**
   - Form daftar yang tadinya cuma nampilin pesan "belum terhubung", sekarang udah nyambung ke `POST /api/auth/register`.
2. **`frontend/src/pages/LoginPage.jsx`**
   - Form login yang tadinya cuma nampilin pesan "belum tersedia", sekarang udah nyambung ke `POST /api/auth/login-user`.
3. **`frontend/src/pages/ProfilePage.jsx`**
   - Data dummy riwayat pesanan (`SAMPLE_ORDERS`) udah dihapus biar cuma nampilin pesanan asli dari database.
   - Otomatis narik data profil, alamat, dan riwayat pesanan dari backend pas halaman dibuka.
   - Tombol simpan profil, tambah/edit/hapus alamat, dan ganti password sekarang semuanya langsung nyimpen ke MongoDB.

---

## 6. Update Dokumentasi Proyek
1. **`BACKEND_ANALYSIS.md`** & **`DATABASE_REQUIREMENTS.md`** — Udah di-update biar sinkron sama kondisi terbaru bahwa backend udah nyambung ke MongoDB `bumikopyor`.
2. **`database_catatan.md`** — Catatan santai ini dibikin di root biar gampang diingat.
