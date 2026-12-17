using System.Globalization;

using BumiKopyor.Api.Models;
using MongoDB.Driver;

namespace BumiKopyor.Api.Services;

public static class DatabaseSeeder
{
    public static async Task SeedEmptyCollectionsAsync(
        MongoDbContext dbContext,
        ILogger logger,
        CancellationToken cancellationToken = default)
    {
        await SeedIfEmptyAsync(dbContext.Products, CreateProducts(), "products", logger, cancellationToken);
        await SeedIfEmptyAsync(dbContext.EducationArticles, CreateArticles(), "education_articles", logger, cancellationToken);
        await SeedIfEmptyAsync(dbContext.Partners, CreatePartners(), "partners", logger, cancellationToken);
    }

    private static async Task SeedIfEmptyAsync<T>(
        IMongoCollection<T> collection,
        IReadOnlyCollection<T> seedData,
        string collectionName,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        var existingCount = await collection.CountDocumentsAsync(
            FilterDefinition<T>.Empty,
            cancellationToken: cancellationToken);

        if (existingCount > 0)
        {
            logger.LogInformation(
                "Skipping {CollectionName} seed because it already contains {DocumentCount} documents.",
                collectionName,
                existingCount);
            return;
        }

        await collection.InsertManyAsync(seedData, cancellationToken: cancellationToken);
        logger.LogInformation(
            "Seeded {DocumentCount} initial documents into {CollectionName}.",
            seedData.Count,
            collectionName);
    }

    private static Product[] CreateProducts() =>
    [
        new()
        {
            Id = 1,
            Name = "Kelapa Kopyor Segar Utuh Grade A",
            Description = "Kelapa kopyor segar pilihan dengan daging tebal dan tekstur pulen. Setiap buah diperiksa sebelum dikirim.",
            Price = 45000,
            PriceLabel = "Harga petani",
            Unit = "/butir",
            UnitDetail = "Tersedia 45 butir",
            Stock = 45,
            Sold = 142,
            Rating = 4.9,
            Reviews = 142,
            Badges = [new() { Label = "Panen harian", Variant = "green" }, new() { Label = "Grade A", Variant = "white" }],
            Farmer = "Kebun Kopyor Dukuhseti",
            Location = "Dukuhseti, Pati",
            Category = "Kelapa Kopyor Segar",
            Tags = ["Grade A", "Siap Kirim"],
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Kelapa kopyor segar",
            Image = "/assets/kelapa-kopyor-segar.jpeg"
        },
        new()
        {
            Id = 2,
            Name = "Daging Kopyor Beku Vakum 500g",
            Description = "Daging kopyor tanpa campuran, dikemas vakum dan dibekukan untuk menjaga mutu selama penyimpanan serta pengiriman.",
            Price = 58000,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Tersedia 80 pack",
            Stock = 80,
            Sold = 312,
            Rating = 5.0,
            Reviews = 312,
            Badges = [new() { Label = "Terlaris", Variant = "orange" }, new() { Label = "Kemasan vakum", Variant = "white" }],
            Farmer = "Mitra Tani Berkah",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = ["Grade A", "Rantai Dingin"],
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging kopyor beku vakum",
            Image = "/assets/daging-kopyor-vakum.jpeg"
        },
        new()
        {
            Id = 3,
            Name = "Es Kopyor Sirup Cocopandan 350ml",
            Description = "Minuman siap saji dengan daging kopyor dan sirup cocopandan. Simpan dingin dan konsumsi sebelum tanggal pada kemasan.",
            Price = 22000,
            PriceLabel = "Botol 350ml",
            Unit = "/botol",
            UnitDetail = "Tersedia 60 botol",
            Stock = 60,
            Sold = 89,
            Rating = 4.8,
            Reviews = 89,
            Badges = [new() { Label = "Siap saji", Variant = "cyan" }],
            Farmer = "UMKM Kopyor Pati",
            Location = "Margoyoso, Pati",
            Category = "Olahan Dingin",
            Tags = ["Siap Kirim"],
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Es kopyor cocopandan",
            Image = "/assets/es-kopyor-sirup.jpeg"
        },
        new()
        {
            Id = 4,
            Name = "Virgin Coconut Oil 250ml",
            Description = "Minyak kelapa murni hasil pengolahan daging kelapa. Informasi komposisi dan penyimpanan tersedia pada label produk.",
            Price = 75000,
            PriceLabel = "Botol 250ml",
            Unit = "/botol",
            UnitDetail = "Tersedia 35 botol",
            Stock = 35,
            Sold = 64,
            Rating = 4.9,
            Reviews = 64,
            Badges = [new() { Label = "Olahan kelapa", Variant = "cyan" }, new() { Label = "Kemasan botol", Variant = "green" }],
            Farmer = "Koperasi Makmur",
            Location = "Gembong, Pati",
            Category = "Bahan Baku B2B",
            Tags = ["VCO", "Siap Kirim"],
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Virgin coconut oil",
            Image = "/assets/vco.jpeg"
        },
        new()
        {
            Id = 5,
            Name = "Kelapa Kopyor Wulung Kulit Merah",
            Description = "Varietas kopyor wulung dengan kulit kemerahan. Ketersediaan mengikuti jadwal panen kebun.",
            Price = 55000,
            PriceLabel = "Perkiraan harga panen",
            Unit = "/butir",
            UnitDetail = "Pre-order, panen berikutnya",
            Stock = 0,
            Sold = 42,
            Rating = 4.9,
            Reviews = 42,
            Badges = [new() { Label = "Pre-order", Variant = "amber" }, new() { Label = "Varietas wulung", Variant = "white" }],
            Farmer = "Mitra Kebun Tayu",
            Location = "Tayu, Pati",
            Category = "Kelapa Kopyor Segar",
            Tags = ["Pre-order"],
            Wishlist = false,
            StockStatus = "preorder",
            ImageLabel = "Kelapa kopyor wulung",
            Image = "/assets/kelapa-wulung-segar.jpeg"
        },
        new()
        {
            Id = 6,
            Name = "Daging Kopyor Flakes Grade B 500g",
            Description = "Potongan daging kopyor untuk bahan campuran minuman, dessert, es, dan pastry.",
            Price = 38000,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Tersedia 50 pack",
            Stock = 50,
            Sold = 76,
            Rating = 4.7,
            Reviews = 76,
            Badges = [new() { Label = "Praktis", Variant = "teal" }],
            Farmer = "Sentra Kopyor Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = ["Grade B", "Bahan olahan"],
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging kopyor flakes",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },
        new()
        {
            Id = 7,
            Name = "Paket Bahan Baku Kopyor Horeca 2kg",
            Description = "Paket daging kopyor beku untuk kebutuhan dapur hotel, restoran, kafe, dan usaha dessert.",
            Price = 360000,
            PriceLabel = "Paket 2kg",
            Unit = "/paket",
            UnitDetail = "Tersedia 15 paket",
            Stock = 15,
            Sold = 28,
            Rating = 4.8,
            Reviews = 28,
            Badges = [new() { Label = "Horeca", Variant = "green" }, new() { Label = "B2B", Variant = "white" }],
            Farmer = "Koperasi Kopyor Pati",
            Location = "Margoyoso, Pati",
            Category = "Bahan Baku B2B",
            Tags = ["Kemasan besar", "Rantai Dingin"],
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Bahan baku kopyor untuk Horeca",
            Image = "/assets/daging-kopyor-vakum.jpeg"
        },
        new()
        {
            Id = 8,
            Name = "Kelapa Kopyor Segar Grade B",
            Description = "Kelapa kopyor segar untuk kebutuhan olahan rumah tangga dan usaha kuliner.",
            Price = 35000,
            PriceLabel = "Harga petani",
            Unit = "/butir",
            UnitDetail = "Tersedia 25 butir",
            Stock = 25,
            Sold = 19,
            Rating = 4.6,
            Reviews = 19,
            Badges = [new() { Label = "Panen harian", Variant = "green" }],
            Farmer = "Mitra Kebun Margoyoso",
            Location = "Margoyoso, Pati",
            Category = "Kelapa Kopyor Segar",
            Tags = ["Grade B", "Siap Kirim"],
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Kelapa kopyor segar",
            Image = "/assets/kelapa-kopyor-segar.jpeg"
        }
    ];

    private static EducationArticle[] CreateArticles()
    {
        var date = $"Update {DateTime.Now.ToString("dd MMM yyyy", new CultureInfo("id-ID"))}";
        return
        [
            new()
            {
                Id = 1,
                Title = "Cara Membedakan Kopyor Asli dan Kelapa Biasa",
                Category = "Dasar",
                Description = "Kenali karakter kelapa kopyor melalui kondisi buah, tekstur, dan informasi asal produk.",
                Content = """
                    Kelapa kopyor memiliki daging buah dengan tekstur yang berbeda dari kelapa biasa. Kondisi buah dapat bervariasi menurut varietas, umur panen, dan penanganannya.

                    Perhatikan kondisi tempurung dan daging setelah buah dibuka. Daging kopyor umumnya terurai dan bertekstur lembut, sementara kelapa biasa memiliki daging yang melekat lebih rapat pada tempurung.

                    Suara saat buah digoyangkan bukan satu-satunya cara memastikan jenis atau mutu buah. Untuk pembelian, mintalah informasi varietas, asal kebun, tanggal panen, dan kebijakan penjual jika buah tidak sesuai deskripsi.
                    """,
                Tag = "Dasar",
                Read = "5 menit",
                Excerpt = "Panduan awal mengenali karakter daging kopyor dan memeriksa informasi produk sebelum membeli.",
                Readers = "2,4rb dibaca",
                Author = "Tim BumiKopyor",
                Date = date,
                Status = "Terbit",
                Image = "/assets/cara-bedakan-kopyor-asli-biasa.jpeg"
            },
            new()
            {
                Id = 2,
                Title = "Penanganan Pascapanen dan Rantai Dingin",
                Category = "Pascapanen",
                Description = "Prinsip penanganan dan pengemasan agar mutu produk kelapa terjaga selama penyimpanan dan distribusi.",
                Content = """
                    Mutu produk kelapa dipengaruhi oleh kebersihan, waktu penanganan, suhu penyimpanan, dan lama distribusi. Pisahkan produk dari bahan yang dapat mencemari atau merusak kemasan.

                    Buah utuh sebaiknya disimpan di tempat bersih dan teduh. Produk daging segar atau beku memerlukan kemasan yang sesuai dan suhu penyimpanan mengikuti spesifikasi produk serta prosedur keamanan pangan.

                    Untuk pengiriman, gunakan kemasan yang melindungi produk dari benturan dan perubahan suhu. Catat waktu panen, waktu pengemasan, kondisi produk, dan kondisi saat diterima sebagai bagian dari kendali mutu.
                    """,
                Tag = "Logistik",
                Read = "7 menit",
                Excerpt = "Langkah dasar menjaga mutu produk kopyor setelah panen dan saat pengiriman.",
                Readers = "1,8rb dibaca",
                Author = "Tim BumiKopyor",
                Date = date,
                Status = "Terbit",
                Image = "/assets/rantai-dingin-sampai-ke-pembeli.jpeg"
            },
            new()
            {
                Id = 3,
                Title = "Dasar Budidaya dan Perawatan Kelapa Kopyor",
                Category = "Budidaya",
                Description = "Pengenalan tahapan budidaya, pencatatan kebun, dan perawatan tanaman kelapa kopyor.",
                Content = """
                    Keberhasilan budidaya kelapa dipengaruhi oleh kesesuaian varietas, kondisi lahan, kualitas bibit, serta perawatan tanaman. Gunakan bibit dengan asal-usul yang jelas dan konsultasikan varietas yang sesuai dengan kondisi setempat.

                    Lakukan pencatatan tanggal tanam, pemupukan, kondisi tanaman, pengendalian gulma, dan kejadian hama atau penyakit. Pemupukan dan pengendalian sebaiknya disesuaikan dengan analisis kondisi lahan serta anjuran penyuluh pertanian.

                    Ketersediaan air, drainase, dan jarak tanam perlu diperhatikan sejak penyiapan lahan. Untuk rekomendasi teknis spesifik, rujuk penyuluh atau pedoman budidaya resmi yang berlaku.
                    """,
                Tag = "Budidaya",
                Read = "10 menit",
                Excerpt = "Poin dasar budidaya kopyor dengan penekanan pada bibit, pencatatan, dan perawatan kebun.",
                Readers = "1,2rb dibaca",
                Author = "Tim BumiKopyor",
                Date = date,
                Status = "Terbit",
                Image = "/assets/budidaya-kopyor.jpeg"
            },
            new()
            {
                Id = 4,
                Title = "Peluang Usaha Olahan Kopyor untuk UMKM",
                Category = "Bisnis UMKM",
                Description = "Contoh produk olahan kopyor dan hal yang perlu diperhatikan sebelum memulai usaha.",
                Content = """
                    Kopyor dapat digunakan sebagai bahan untuk minuman, hidangan penutup, dan produk olahan lainnya. Pilih produk berdasarkan kemampuan pasokan, kebutuhan pelanggan, masa simpan, dan kelengkapan fasilitas pengolahan.

                    Sebelum berjualan, hitung biaya bahan baku, kemasan, tenaga kerja, penyimpanan, distribusi, serta produk yang tidak terjual. Uji resep dan kemasan dalam jumlah kecil, lalu kumpulkan masukan pelanggan.

                    Pastikan informasi bahan, penyimpanan, masa konsumsi, dan perizinan sesuai ketentuan yang berlaku. Kerja sama dengan pemasok membantu menjaga konsistensi mutu dan ketersediaan bahan baku.
                    """,
                Tag = "Bisnis",
                Read = "8 menit",
                Excerpt = "Ide pengembangan produk kopyor dan pengelolaan dasar usaha olahan skala UMKM.",
                Readers = "Dalam terbit",
                Author = "Tim BumiKopyor",
                Date = date,
                Status = "Terbit",
                Image = "/assets/peluang-usaha-kopyor-umkm.jpeg"
            }
        ];
    }

    private static Partner[] CreatePartners() =>
    [
        new()
        {
            Id = "partner-agro-kopyor-kenanti",
            Name = "Agro Kopyor Kenanti",
            Farm = "Agro Kopyor Kenanti",
            Location = "Dukuhseti, Pati",
            Address = "Jl. Tayu - Puncel, RT.06/RW.01, Kenanti, Dukuhseti, Kabupaten Pati, Jawa Tengah",
            Land = "Belum dicatat",
            Trees = "520 pohon",
            Phone = "0852-1046-7930",
            Focus = "Kelapa kopyor segar dan daging kopyor",
            Latitude = -6.4909877,
            Longitude = 111.0415096,
            Tags = ["Sentra Produksi", "Siap Kunjung"],
            Registered = "Data awal",
            Image = "/assets/budidaya-kopyor.jpeg",
            Status = "Terverifikasi"
        },
        new()
        {
            Id = "partner-kampoeng-kopyor-pati",
            Name = "Kampoeng Kopyor Pati",
            Farm = "Kampoeng Kopyor Pati",
            Location = "Sendangrejo, Tayu, Pati",
            Address = "Jl. Raya Tayu Pati Bondol 02/01, Sendangrejo, Tayu, Kabupaten Pati, Jawa Tengah",
            Land = "Belum dicatat",
            Trees = "380 pohon",
            Phone = "0812-8946-1163",
            Focus = "Sentra produksi dan agrowisata kopyor",
            Latitude = -6.5608056,
            Longitude = 111.0366816,
            Tags = ["Bibit & Perbibitan", "Agrowisata"],
            Registered = "Data awal",
            Image = "/assets/hero-section.jpeg",
            Status = "Terverifikasi"
        },
        new()
        {
            Id = "partner-agro-potensi",
            Name = "Kebun Kelapa Kopyor Agro Potensi",
            Farm = "Kebun Kelapa Kopyor Agro Potensi",
            Location = "Ngagel, Dukuhseti, Pati",
            Address = "G25Q+F3F, Jl. Poh Gading, Ngagel, Dukuhseti, Kabupaten Pati, Jawa Tengah",
            Land = "Belum dicatat",
            Trees = "210 pohon",
            Phone = "0856-4058-3192",
            Focus = "Budidaya kelapa kopyor",
            Latitude = -6.491304,
            Longitude = 111.0376679,
            Tags = ["Wisata Edukasi"],
            Registered = "Data awal",
            Image = "/assets/kelapa-kopyor-segar.jpeg",
            Status = "Terverifikasi"
        },
        new()
        {
            Id = "partner-kopyor-mbah-nyumi",
            Name = "Kebun Kopyor Mbah Nyumi",
            Farm = "Kebun Kopyor Mbah Nyumi",
            Location = "Ngagel, Dukuhseti, Pati",
            Address = "G25P+GH7, Jl. Poh Gading, Ngagel, Dukuhseti, Kabupaten Pati, Jawa Tengah",
            Land = "Belum dicatat",
            Trees = "740 pohon",
            Phone = "0813-9036-3031",
            Focus = "Kebun kelapa kopyor",
            Latitude = -6.4912065,
            Longitude = 111.0364352,
            Tags = ["Sentra Produksi", "Wisata Edukasi"],
            Registered = "Data awal",
            Image = "/assets/budidaya-kopyor.jpeg",
            Status = "Terverifikasi"
        },
        new()
        {
            Id = "partner-centra-kelapa-kopyor",
            Name = "Centra Kelapa Kopyor",
            Farm = "Centra Kelapa Kopyor",
            Location = "Sambiroto, Tayu, Pati",
            Address = "F373+CFG, Belah Lor, Sambiroto, Tayu, Kabupaten Pati, Jawa Tengah",
            Land = "Belum dicatat",
            Trees = "290 pohon",
            Phone = "",
            Focus = "Kopyor potong langsung dan olahan lokal",
            Latitude = -6.5364345,
            Longitude = 111.0536999,
            Tags = ["Kopyor Potong Langsung"],
            Registered = "Data awal",
            Image = "/assets/kelapa-kopyor-segar.jpeg",
            Status = "Terverifikasi"
        },
        new()
        {
            Id = "partner-omah-kopyor-ngagel",
            Name = "Omah Kopyor Ngagel",
            Farm = "Omah Kopyor Ngagel",
            Location = "Ngagel, Dukuhseti, Pati",
            Address = "Jl. Poh Gading, RT.04/RW.02, Ngagel, Dukuhseti, Kabupaten Pati, Jawa Tengah",
            Land = "Belum dicatat",
            Trees = "210 pohon",
            Phone = "0823-2420-4880",
            Focus = "Budidaya kelapa kopyor",
            Latitude = -6.4912448,
            Longitude = 111.0376184,
            Tags = ["Sentra Produksi"],
            Registered = "Data awal",
            Image = "/assets/budidaya-kopyor.jpeg",
            Status = "Terverifikasi"
        },
        new()
        {
            Id = "partner-kelapa-kopyor-dukuhseti",
            Name = "Kelapa Kopyor Dukuhseti",
            Farm = "Kelapa Kopyor Dukuhseti",
            Location = "Ngagel, Dukuhseti, Pati",
            Address = "Jl. Ngagel No.006/004, Ngagel, Dukuhseti, Kabupaten Pati, Jawa Tengah",
            Land = "Belum dicatat",
            Trees = "290 pohon",
            Phone = "0813-9036-3031",
            Focus = "Budidaya dan penjualan kelapa kopyor",
            Latitude = -6.490773,
            Longitude = 111.0340695,
            Tags = ["Kopyor Potong Langsung"],
            Registered = "Data awal",
            Image = "/assets/kelapa-wulung-segar.jpeg",
            Status = "Terverifikasi"
        },
        new()
        {
            Id = "partner-bibit-kopyor-greenhouse-nusantara",
            Name = "Bibit Kopyor Greenhouse Nusantara",
            Farm = "Bibit Kopyor Greenhouse Nusantara",
            Location = "Alasdowo, Dukuhseti, Pati",
            Address = "Sekrangkong RT 02/RW.03, Alasdowo, Dukuhseti, Kabupaten Pati, Jawa Tengah",
            Land = "Belum dicatat",
            Trees = "210 pohon",
            Phone = "0895-3467-19476",
            Focus = "Pembibitan kelapa kopyor",
            Latitude = -6.4712033,
            Longitude = 111.0370704,
            Tags = ["Bibit & Perbibitan"],
            Registered = "Data awal",
            Image = "/assets/budidaya-kopyor.jpeg",
            Status = "Terverifikasi"
        }
    ];
}
