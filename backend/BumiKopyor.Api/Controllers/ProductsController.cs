// backend/BumiKopyor.Api/Controllers/ProductsController.cs
using Microsoft.AspNetCore.Mvc;
using BumiKopyor.Api.Models;

namespace BumiKopyor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private static readonly List<Product> products = new()
    {
        // PRODUK 1
        new Product
        {
            Id = 1,
            Name = "Kelapa Kopyor Segar Utuh Grade A",
            Description = "Daging tebal pulen alami, air manis segar bergaransi sensor akustik lolos seleksi lab sentra.",
            Price = 45000,
            PriceLabel = "Harga Petani",
            Unit = "/butir",
            UnitDetail = "Tersisa 45 butir",
            Rating = 4.9,
            Reviews = 142,
            Badges = new()
            {
                new ProductBadge { Label = "Panen Hari Ini", Variant = "green" },
                new ProductBadge { Label = "Grade A", Variant = "white" }
            },
            Farmer = "Kebun Pak Joko",
            Location = "Dukuhseti, Pati",
            Category = "Kelapa Kopyor Segar",
            Tags = new() { "Grade A Super", "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Kelapa Kopyor Segar Belah",
            Image = "/assets/kelapa-kopyor-segar.jpeg"
        },

        // PRODUK 2
        new Product
        {
            Id = 2,
            Name = "Daging Kopyor Beku Vakum 500g",
            Description = "Daging kopyor murni dibekukan seketika (-18°C) tanpa pemanis buatan, siap olah hotel & resto.",
            Price = 58000,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Stok Melimpah",
            Rating = 5.0,
            Reviews = 312,
            Badges = new()
            {
                new ProductBadge { Label = "Best Seller", Variant = "orange" },
                new ProductBadge { Label = "100% Tanpa Air", Variant = "white" }
            },
            Farmer = "Mitra Tani Berkah",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Grade A Super", "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Beku Vakum",
            Image = "/assets/daging-kopyor-vakum.jpeg"
        },

        // PRODUK 3
        new Product
        {
            Id = 3,
            Name = "Es Kopyor Sirup Cocopandan Botol 350ml",
            Description = "Daging kopyor melimpah dengan sirup gula aren asli dan sari kopyor segar asli Pati.",
            Price = 22000,
            PriceLabel = "Siap Saji 350ml",
            Unit = "/botol",
            UnitDetail = "Cold Bottled",
            Rating = 4.8,
            Reviews = 89,
            Badges = new()
            {
                new ProductBadge { Label = "Siap Minum", Variant = "cyan" }
            },
            Farmer = "UMKM Ny. Wardani",
            Location = "Margoyoso, Pati",
            Category = "Olahan Dingin",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Es Kopyor Sirup Cocopandan",
            Image = "/assets/es-kopyor-sirup.jpeg"
        },

        // PRODUK 4
        new Product
        {
            Id = 4,
            Name = "Extra Virgin Coconut Oil (VCO) 250ml",
            Description = "Fermentasi dingin alami kaya asam laurat, tanpa pemanasan kimiawi untuk daya tahan tubuh & kulit.",
            Price = 75000,
            PriceLabel = "Kemasan 250ml",
            Unit = "/botol",
            UnitDetail = "Asam Laurat 53%",
            Rating = 4.9,
            Reviews = 64,
            Badges = new()
            {
                new ProductBadge { Label = "Cold Pressed", Variant = "cyan" },
                new ProductBadge { Label = "Organik", Variant = "green" }
            },
            Farmer = "Koperasi Makmur",
            Location = "Gembong, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Grade A Super" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "VCO Extra Virgin 250ml",
            Image = "/assets/vco.jpeg"
        },

        // PRODUK 5
        new Product
        {
            Id = 5,
            Name = "Kelapa Kopyor Wulung Super (Kulit Merah)",
            Description = "Khasiat herbal tinggi dan tekstur lembut premium favorit kolektor buah & pecinta kopyor nusantara.",
            Price = 55000,
            PriceLabel = "Varietas Khusus",
            Unit = "/butir",
            UnitDetail = "Panen 3 Hari",
            Rating = 4.9,
            Reviews = 42,
            Badges = new()
            {
                new ProductBadge { Label = "Pre-Order", Variant = "amber" },
                new ProductBadge { Label = "Varietas Langka", Variant = "white" }
            },
            Farmer = "Kebun Pak Toni",
            Location = "Tayu, Pati",
            Category = "Kelapa Kopyor Segar",
            Tags = new() { "Pre-Order" },
            Wishlist = false,
            StockStatus = "preorder",
            ImageLabel = "Kelapa Kopyor Wulung Kulit Merah",
            Image = "/assets/kelapa-wulung-segar.jpeg"
        },

        // PRODUK 6
        new Product
        {
            Id = 6,
            Name = "Daging Kopyor Flakes Grade B (500g)",
            Description = "Potongan daging kopyor praktis untuk campuran kafe, dessert, es teler, dan pastry artisan.",
            Price = 38000,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Ideal Kafe & Es",
            Rating = 4.7,
            Reviews = 76,
            Badges = new()
            {
                new ProductBadge { Label = "Hemat", Variant = "teal" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 7
        new Product
        {
            Id = 7,
            Name = "Daging Kopyor Flakes Grade B (1kg)",
            Description = "Potongan daging kopyor praktis dalam kemasan besar untuk kebutuhan kafe, restoran, dessert, dan pastry artisan.",
            Price = 72000,
            PriceLabel = "Kemasan 1kg",
            Unit = "/pack",
            UnitDetail = "Kemasan Ekonomis",
            Rating = 4.8,
            Reviews = 91,
            Badges = new()
            {
                new ProductBadge { Label = "Hemat", Variant = "teal" },
                new ProductBadge { Label = "Kemasan Besar", Variant = "white" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Grade B 1kg",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 8
        new Product
        {
            Id = 8,
            Name = "Daging Kopyor Flakes Grade B (250g)",
            Description = "Potongan daging kopyor pilihan dalam kemasan praktis untuk campuran minuman, es teler, dan dessert rumahan.",
            Price = 21000,
            PriceLabel = "Kemasan 250g",
            Unit = "/pack",
            UnitDetail = "Porsi Praktis",
            Rating = 4.7,
            Reviews = 58,
            Badges = new()
            {
                new ProductBadge { Label = "Ekonomis", Variant = "teal" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Grade B 250g",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 9
        new Product
        {
            Id = 9,
            Name = "Daging Kopyor Flakes Grade B (2kg)",
            Description = "Kemasan grosir potongan daging kopyor untuk produksi es teler, minuman kopyor, dan dessert dalam jumlah besar.",
            Price = 140000,
            PriceLabel = "Kemasan 2kg",
            Unit = "/pack",
            UnitDetail = "Grosir Restoran",
            Rating = 4.9,
            Reviews = 105,
            Badges = new()
            {
                new ProductBadge { Label = "Grosir", Variant = "teal" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Grade B 2kg",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 10
        new Product
        {
            Id = 10,
            Name = "Daging Kopyor Flakes Grade B Premium (500g)",
            Description = "Potongan daging kopyor terseleksi dengan ukuran relatif seragam untuk topping minuman dan hidangan penutup.",
            Price = 42000,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Sortiran Premium",
            Rating = 4.8,
            Reviews = 83,
            Badges = new()
            {
                new ProductBadge { Label = "Premium", Variant = "green" }
            },
            Farmer = "Mitra Tani Berkah",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Grade A Super", "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Premium",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 11
        new Product
        {
            Id = 11,
            Name = "Daging Kopyor Flakes Siap Olah (500g)",
            Description = "Potongan daging kopyor siap digunakan sebagai bahan campuran minuman dingin, puding, dan aneka dessert.",
            Price = 39000,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Siap Digunakan",
            Rating = 4.7,
            Reviews = 69,
            Badges = new()
            {
                new ProductBadge { Label = "Siap Olah", Variant = "teal" }
            },
            Farmer = "Kebun Pak Joko",
            Location = "Dukuhseti, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Siap Olah",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 12
        new Product
        {
            Id = 12,
            Name = "Daging Kopyor Flakes Pilihan (500g)",
            Description = "Potongan daging kopyor pilihan untuk bahan es campur, es buah, minuman spesial, dan sajian keluarga.",
            Price = 40000,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Pilihan Sentra",
            Rating = 4.8,
            Reviews = 72,
            Badges = new()
            {
                new ProductBadge { Label = "Pilihan Petani", Variant = "green" }
            },
            Farmer = "Koperasi Makmur",
            Location = "Gembong, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Pilihan",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 13
        new Product
        {
            Id = 13,
            Name = "Daging Kopyor Flakes Paket Usaha (1kg)",
            Description = "Kemasan daging kopyor untuk pelaku usaha minuman dan dessert yang membutuhkan bahan baku dalam jumlah lebih banyak.",
            Price = 76000,
            PriceLabel = "Kemasan 1kg",
            Unit = "/pack",
            UnitDetail = "Paket Usaha",
            Rating = 4.9,
            Reviews = 112,
            Badges = new()
            {
                new ProductBadge { Label = "Paket Usaha", Variant = "teal" },
                new ProductBadge { Label = "Best Seller", Variant = "orange" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Paket Usaha",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 14
        new Product
        {
            Id = 14,
            Name = "Daging Kopyor Flakes Kemasan Restoran (3kg)",
            Description = "Kemasan besar potongan daging kopyor untuk kebutuhan produksi restoran, katering, dan usaha dessert.",
            Price = 205000,
            PriceLabel = "Kemasan 3kg",
            Unit = "/pack",
            UnitDetail = "Stok Restoran",
            Rating = 4.8,
            Reviews = 87,
            Badges = new()
            {
                new ProductBadge { Label = "Grosir", Variant = "teal" }
            },
            Farmer = "Mitra Tani Berkah",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Kemasan Restoran",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 15
        new Product
        {
            Id = 15,
            Name = "Daging Kopyor Flakes Grade B Beku (500g)",
            Description = "Potongan daging kopyor dalam kemasan beku untuk membantu menjaga kualitas selama penyimpanan dan pengiriman.",
            Price = 41000,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Produk Beku",
            Rating = 4.8,
            Reviews = 94,
            Badges = new()
            {
                new ProductBadge { Label = "Frozen", Variant = "cyan" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Beku",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 16
        new Product
        {
            Id = 16,
            Name = "Daging Kopyor Flakes Paket Kafe (500g)",
            Description = "Potongan daging kopyor praktis untuk topping es kopyor, minuman dingin, dan menu dessert kafe.",
            Price = 38500,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Khusus Kafe",
            Rating = 4.7,
            Reviews = 65,
            Badges = new()
            {
                new ProductBadge { Label = "Favorit Kafe", Variant = "teal" }
            },
            Farmer = "Kebun Pak Toni",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Paket Kafe",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 17
        new Product
        {
            Id = 17,
            Name = "Daging Kopyor Flakes Paket Dessert (500g)",
            Description = "Potongan daging kopyor untuk campuran puding, es krim, salad buah, dan berbagai hidangan penutup.",
            Price = 39500,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Khusus Dessert",
            Rating = 4.8,
            Reviews = 78,
            Badges = new()
            {
                new ProductBadge { Label = "Dessert Choice", Variant = "teal" }
            },
            Farmer = "Koperasi Makmur",
            Location = "Gembong, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Paket Dessert",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 18
        new Product
        {
            Id = 18,
            Name = "Daging Kopyor Flakes Grade B (750g)",
            Description = "Kemasan menengah potongan daging kopyor untuk kebutuhan usaha minuman, es campur, dan hidangan penutup.",
            Price = 55000,
            PriceLabel = "Kemasan 750g",
            Unit = "/pack",
            UnitDetail = "Kemasan Menengah",
            Rating = 4.7,
            Reviews = 61,
            Badges = new()
            {
                new ProductBadge { Label = "Praktis", Variant = "teal" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes 750g",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 19
        new Product
        {
            Id = 19,
            Name = "Daging Kopyor Flakes Siap Produksi (1kg)",
            Description = "Potongan daging kopyor untuk kebutuhan produksi minuman dan makanan berbahan kopyor dalam skala usaha.",
            Price = 74000,
            PriceLabel = "Kemasan 1kg",
            Unit = "/pack",
            UnitDetail = "Siap Produksi",
            Rating = 4.9,
            Reviews = 99,
            Badges = new()
            {
                new ProductBadge { Label = "Siap Produksi", Variant = "green" }
            },
            Farmer = "Mitra Tani Berkah",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Siap Produksi",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 20
        new Product
        {
            Id = 20,
            Name = "Daging Kopyor Flakes Grade B Paket Grosir (5kg)",
            Description = "Kemasan grosir potongan daging kopyor untuk restoran, katering, dan produsen minuman kopyor skala besar.",
            Price = 330000,
            PriceLabel = "Kemasan 5kg",
            Unit = "/pack",
            UnitDetail = "Paket Grosir",
            Rating = 4.9,
            Reviews = 128,
            Badges = new()
            {
                new ProductBadge { Label = "Grosir", Variant = "teal" },
                new ProductBadge { Label = "Hemat", Variant = "green" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Paket Grosir",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 21
        new Product
        {
            Id = 21,
            Name = "Daging Kopyor Flakes Grade A (500g)",
            Description = "Potongan daging kopyor pilihan dengan kualitas Grade A untuk bahan minuman dan dessert premium.",
            Price = 48000,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Grade A",
            Rating = 4.9,
            Reviews = 115,
            Badges = new()
            {
                new ProductBadge { Label = "Grade A", Variant = "green" },
                new ProductBadge { Label = "Premium", Variant = "white" }
            },
            Farmer = "Kebun Pak Joko",
            Location = "Dukuhseti, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Grade A Super", "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Grade A",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 22
        new Product
        {
            Id = 22,
            Name = "Santan Kelapa Kopyor Murni (500ml)",
            Description = "Santan kopyor segar untuk campuran masakan, minuman tradisional, dan berbagai olahan makanan.",
            Price = 28000,
            PriceLabel = "Kemasan 500ml",
            Unit = "/botol",
            UnitDetail = "Santan Segar",
            Rating = 4.8,
            Reviews = 67,
            Badges = new()
            {
                new ProductBadge { Label = "Murni", Variant = "green" }
            },
            Farmer = "Koperasi Makmur",
            Location = "Gembong, Pati",
            Category = "Olahan Kelapa",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Santan Kelapa Kopyor",
            Image = "/assets/daging-kopyor-vakum.jpeg"
        },

        // PRODUK 23
        new Product
        {
            Id = 23,
            Name = "Kelapa Kopyor Segar Grade B",
            Description = "Kelapa kopyor segar dengan ukuran sedang dan daging lembut, cocok untuk konsumsi keluarga.",
            Price = 35000,
            PriceLabel = "Harga Petani",
            Unit = "/butir",
            UnitDetail = "Stok Tersedia",
            Rating = 4.7,
            Reviews = 53,
            Badges = new()
            {
                new ProductBadge { Label = "Grade B", Variant = "white" },
                new ProductBadge { Label = "Segar", Variant = "green" }
            },
            Farmer = "Kebun Pak Toni",
            Location = "Tayu, Pati",
            Category = "Kelapa Kopyor Segar",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Kelapa Kopyor Segar",
            Image = "/assets/kelapa-kopyor-segar.jpeg"
        },

        // PRODUK 24
        new Product
        {
            Id = 24,
            Name = "Kelapa Kopyor Segar Paket 5 Butir",
            Description = "Paket lima butir kelapa kopyor segar untuk kebutuhan keluarga, acara, dan usaha minuman.",
            Price = 210000,
            PriceLabel = "Paket 5 Butir",
            Unit = "/paket",
            UnitDetail = "Isi 5 Butir",
            Rating = 4.9,
            Reviews = 46,
            Badges = new()
            {
                new ProductBadge { Label = "Paket Hemat", Variant = "teal" }
            },
            Farmer = "Kebun Pak Joko",
            Location = "Dukuhseti, Pati",
            Category = "Kelapa Kopyor Segar",
            Tags = new() { "Grade A Super", "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Paket Kelapa Kopyor Segar",
            Image = "/assets/kelapa-kopyor-segar.jpeg"
        },

        // PRODUK 25
        new Product
        {
            Id = 25,
            Name = "Daging Kopyor Beku Vakum (1kg)",
            Description = "Daging kopyor dalam kemasan vakum ukuran satu kilogram untuk kebutuhan usaha kuliner dan restoran.",
            Price = 110000,
            PriceLabel = "Kemasan 1kg",
            Unit = "/pack",
            UnitDetail = "Kemasan Besar",
            Rating = 4.9,
            Reviews = 102,
            Badges = new()
            {
                new ProductBadge { Label = "Frozen", Variant = "cyan" },
                new ProductBadge { Label = "Kemasan Besar", Variant = "white" }
            },
            Farmer = "Mitra Tani Berkah",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Beku Vakum 1kg",
            Image = "/assets/daging-kopyor-vakum.jpeg"
        },

        // PRODUK 26
        new Product
        {
            Id = 26,
            Name = "Es Kopyor Original Botol 350ml",
            Description = "Minuman es kopyor dengan rasa original yang menyegarkan dan potongan daging kopyor.",
            Price = 20000,
            PriceLabel = "Siap Saji 350ml",
            Unit = "/botol",
            UnitDetail = "Rasa Original",
            Rating = 4.8,
            Reviews = 74,
            Badges = new()
            {
                new ProductBadge { Label = "Siap Minum", Variant = "cyan" }
            },
            Farmer = "UMKM Ny. Wardani",
            Location = "Margoyoso, Pati",
            Category = "Olahan Dingin",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Es Kopyor Original",
            Image = "/assets/es-kopyor-sirup.jpeg"
        },

        // PRODUK 27
        new Product
        {
            Id = 27,
            Name = "Es Kopyor Melon Botol 350ml",
            Description = "Minuman kopyor dengan perpaduan rasa melon dan potongan daging kopyor yang menyegarkan.",
            Price = 22000,
            PriceLabel = "Siap Saji 350ml",
            Unit = "/botol",
            UnitDetail = "Rasa Melon",
            Rating = 4.7,
            Reviews = 61,
            Badges = new()
            {
                new ProductBadge { Label = "Varian Rasa", Variant = "green" }
            },
            Farmer = "UMKM Ny. Wardani",
            Location = "Margoyoso, Pati",
            Category = "Olahan Dingin",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Es Kopyor Melon",
            Image = "/assets/es-kopyor-sirup.jpeg"
        },

        // PRODUK 28
        new Product
        {
            Id = 28,
            Name = "Es Kopyor Gula Aren Botol 350ml",
            Description = "Minuman kopyor dengan perpaduan gula aren dan daging kelapa kopyor untuk sajian dingin.",
            Price = 23000,
            PriceLabel = "Siap Saji 350ml",
            Unit = "/botol",
            UnitDetail = "Gula Aren",
            Rating = 4.9,
            Reviews = 82,
            Badges = new()
            {
                new ProductBadge { Label = "Favorit", Variant = "orange" }
            },
            Farmer = "UMKM Ny. Wardani",
            Location = "Margoyoso, Pati",
            Category = "Olahan Dingin",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Es Kopyor Gula Aren",
            Image = "/assets/es-kopyor-sirup.jpeg"
        },

        // PRODUK 29
        new Product
        {
            Id = 29,
            Name = "Daging Kopyor Flakes Grade B (3kg)",
            Description = "Kemasan besar potongan daging kopyor untuk kebutuhan produksi minuman dan dessert skala usaha.",
            Price = 210000,
            PriceLabel = "Kemasan 3kg",
            Unit = "/pack",
            UnitDetail = "Paket Usaha",
            Rating = 4.8,
            Reviews = 88,
            Badges = new()
            {
                new ProductBadge { Label = "Grosir", Variant = "teal" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes 3kg",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 30
        new Product
        {
            Id = 30,
            Name = "Daging Kopyor Flakes Grade B (100g)",
            Description = "Kemasan kecil potongan daging kopyor untuk percobaan resep, topping minuman, dan dessert rumahan.",
            Price = 10000,
            PriceLabel = "Kemasan 100g",
            Unit = "/pack",
            UnitDetail = "Porsi Kecil",
            Rating = 4.7,
            Reviews = 49,
            Badges = new()
            {
                new ProductBadge { Label = "Ekonomis", Variant = "teal" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes 100g",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 31
        new Product
        {
            Id = 31,
            Name = "Daging Kopyor Parut Segar (500g)",
            Description = "Daging kelapa kopyor yang telah diparut untuk memudahkan proses pembuatan minuman dan makanan.",
            Price = 43000,
            PriceLabel = "Kemasan 500g",
            Unit = "/pack",
            UnitDetail = "Siap Digunakan",
            Rating = 4.8,
            Reviews = 71,
            Badges = new()
            {
                new ProductBadge { Label = "Praktis", Variant = "teal" }
            },
            Farmer = "Kebun Pak Joko",
            Location = "Dukuhseti, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Parut",
            Image = "/assets/daging-kopyor-vakum.jpeg"
        },

        // PRODUK 32
        new Product
        {
            Id = 32,
            Name = "Daging Kopyor Beku Vakum (250g)",
            Description = "Daging kopyor beku dalam kemasan kecil yang praktis untuk kebutuhan rumah tangga.",
            Price = 31000,
            PriceLabel = "Kemasan 250g",
            Unit = "/pack",
            UnitDetail = "Porsi Rumah Tangga",
            Rating = 4.8,
            Reviews = 59,
            Badges = new()
            {
                new ProductBadge { Label = "Frozen", Variant = "cyan" }
            },
            Farmer = "Mitra Tani Berkah",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Beku 250g",
            Image = "/assets/daging-kopyor-vakum.jpeg"
        },

        // PRODUK 33
        new Product
        {
            Id = 33,
            Name = "Kelapa Kopyor Segar Paket 10 Butir",
            Description = "Paket sepuluh butir kelapa kopyor segar untuk kebutuhan acara, katering, dan usaha minuman.",
            Price = 420000,
            PriceLabel = "Paket 10 Butir",
            Unit = "/paket",
            UnitDetail = "Isi 10 Butir",
            Rating = 4.9,
            Reviews = 37,
            Badges = new()
            {
                new ProductBadge { Label = "Paket Grosir", Variant = "teal" }
            },
            Farmer = "Kebun Pak Joko",
            Location = "Dukuhseti, Pati",
            Category = "Kelapa Kopyor Segar",
            Tags = new() { "Grade A Super", "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Kelapa Kopyor Paket 10 Butir",
            Image = "/assets/kelapa-kopyor-segar.jpeg"
        },

        // PRODUK 34
        new Product
        {
            Id = 34,
            Name = "Kelapa Kopyor Wulung Paket 3 Butir",
            Description = "Paket tiga butir kelapa kopyor wulung dengan karakteristik kulit merah dan daging lembut.",
            Price = 160000,
            PriceLabel = "Paket 3 Butir",
            Unit = "/paket",
            UnitDetail = "Isi 3 Butir",
            Rating = 4.9,
            Reviews = 28,
            Badges = new()
            {
                new ProductBadge { Label = "Varietas Khusus", Variant = "amber" }
            },
            Farmer = "Kebun Pak Toni",
            Location = "Tayu, Pati",
            Category = "Kelapa Kopyor Segar",
            Tags = new() { "Pre-Order" },
            Wishlist = false,
            StockStatus = "preorder",
            ImageLabel = "Kelapa Kopyor Wulung Paket 3",
            Image = "/assets/kelapa-wulung-segar.jpeg"
        },

        // PRODUK 35
        new Product
        {
            Id = 35,
            Name = "VCO Extra Virgin (100ml)",
            Description = "Minyak kelapa murni hasil pengolahan dingin dalam kemasan kecil yang praktis.",
            Price = 35000,
            PriceLabel = "Kemasan 100ml",
            Unit = "/botol",
            UnitDetail = "Kemasan Praktis",
            Rating = 4.8,
            Reviews = 51,
            Badges = new()
            {
                new ProductBadge { Label = "Cold Pressed", Variant = "cyan" }
            },
            Farmer = "Koperasi Makmur",
            Location = "Gembong, Pati",
            Category = "Olahan Kelapa",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "VCO Extra Virgin 100ml",
            Image = "/assets/vco.jpeg"
        },

        // PRODUK 36
        new Product
        {
            Id = 36,
            Name = "VCO Extra Virgin (500ml)",
            Description = "Minyak kelapa murni hasil pengolahan dingin dalam kemasan besar untuk penggunaan rutin.",
            Price = 135000,
            PriceLabel = "Kemasan 500ml",
            Unit = "/botol",
            UnitDetail = "Kemasan Besar",
            Rating = 4.9,
            Reviews = 43,
            Badges = new()
            {
                new ProductBadge { Label = "Cold Pressed", Variant = "cyan" },
                new ProductBadge { Label = "Organik", Variant = "green" }
            },
            Farmer = "Koperasi Makmur",
            Location = "Gembong, Pati",
            Category = "Olahan Kelapa",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "VCO Extra Virgin 500ml",
            Image = "/assets/vco.jpeg"
        },

        // PRODUK 37
        new Product
        {
            Id = 37,
            Name = "Daging Kopyor Flakes Paket Katering (2kg)",
            Description = "Kemasan daging kopyor untuk kebutuhan katering, acara keluarga, dan penyedia hidangan penutup.",
            Price = 145000,
            PriceLabel = "Kemasan 2kg",
            Unit = "/pack",
            UnitDetail = "Paket Katering",
            Rating = 4.8,
            Reviews = 63,
            Badges = new()
            {
                new ProductBadge { Label = "Paket Usaha", Variant = "teal" }
            },
            Farmer = "Sentra Tayu",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Paket Katering",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 38
        new Product
        {
            Id = 38,
            Name = "Daging Kopyor Flakes Premium (1kg)",
            Description = "Potongan daging kopyor pilihan dengan sortiran premium untuk kebutuhan restoran dan usaha dessert.",
            Price = 85000,
            PriceLabel = "Kemasan 1kg",
            Unit = "/pack",
            UnitDetail = "Sortiran Premium",
            Rating = 4.9,
            Reviews = 86,
            Badges = new()
            {
                new ProductBadge { Label = "Premium", Variant = "green" }
            },
            Farmer = "Mitra Tani Berkah",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Grade A Super", "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Flakes Premium 1kg",
            Image = "/assets/daging-kopyor-flakes-grade-b.jpeg"
        },

        // PRODUK 39
        new Product
        {
            Id = 39,
            Name = "Daging Kopyor Beku Vakum Paket Usaha (2kg)",
            Description = "Paket daging kopyor beku dalam kemasan vakum untuk kebutuhan produksi minuman dan makanan.",
            Price = 215000,
            PriceLabel = "Kemasan 2kg",
            Unit = "/pack",
            UnitDetail = "Paket Usaha",
            Rating = 4.9,
            Reviews = 77,
            Badges = new()
            {
                new ProductBadge { Label = "Frozen", Variant = "cyan" },
                new ProductBadge { Label = "Paket Usaha", Variant = "teal" }
            },
            Farmer = "Mitra Tani Berkah",
            Location = "Tayu, Pati",
            Category = "Bahan Baku B2B",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Daging Kopyor Beku Vakum 2kg",
            Image = "/assets/daging-kopyor-vakum.jpeg"
        },

        // PRODUK 40
        new Product
        {
            Id = 40,
            Name = "Es Kopyor Cocopandan Paket 5 Botol",
            Description = "Paket lima botol es kopyor rasa cocopandan untuk acara keluarga, pertemuan, dan konsumsi bersama.",
            Price = 100000,
            PriceLabel = "Paket 5 Botol",
            Unit = "/paket",
            UnitDetail = "Isi 5 Botol",
            Rating = 4.9,
            Reviews = 56,
            Badges = new()
            {
                new ProductBadge { Label = "Paket Hemat", Variant = "teal" },
                new ProductBadge { Label = "Siap Minum", Variant = "cyan" }
            },
            Farmer = "UMKM Ny. Wardani",
            Location = "Margoyoso, Pati",
            Category = "Olahan Dingin",
            Tags = new() { "Siap Kirim" },
            Wishlist = false,
            StockStatus = "available",
            ImageLabel = "Paket Es Kopyor Cocopandan",
            Image = "/assets/es-kopyor-sirup.jpeg"
        }

    };

    [HttpGet]
    public ActionResult<object> GetProducts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] string? category = null,
        [FromQuery] string sortBy = "popular")
    {
        // 1. Validasi pagination.
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        // 2. Mulai dari seluruh produk (bukan hanya produk halaman aktif).
        IEnumerable<Product> result = products;

        // 3. SEARCH: Nama, deskripsi, petani, dan lokasi.
        if (!string.IsNullOrWhiteSpace(search))
        {
            string keyword = search.Trim();

            result = result.Where(p =>
                p.Name.Contains(
                    keyword,
                    StringComparison.OrdinalIgnoreCase
                ) ||
                p.Description.Contains(
                    keyword,
                    StringComparison.OrdinalIgnoreCase
                ) ||
                p.Farmer.Contains(
                    keyword,
                    StringComparison.OrdinalIgnoreCase
                ) ||
                p.Location.Contains(
                    keyword,
                    StringComparison.OrdinalIgnoreCase
                )
            );
        }

        // 4. FILTER KATEGORI.
        if (!string.IsNullOrWhiteSpace(category) &&
            !string.Equals(
                category.Trim(),
                "Semua Produk",
                StringComparison.OrdinalIgnoreCase
            ))
        {
            result = result.Where(p =>
                string.Equals(
                    p.Category,
                    category.Trim(),
                    StringComparison.OrdinalIgnoreCase
                )
            );
        }

        // 5. SORTING.
        result = sortBy.Trim().ToLowerInvariant() switch
        {
            "price-asc" => result.OrderBy(p => p.Price),

            "price-desc" => result.OrderByDescending(p => p.Price),

            "rating" => result.OrderByDescending(p => p.Rating),

            "newest" => result.OrderByDescending(p => p.Id),

            _ => result.OrderByDescending(p => p.Reviews)
        };

        // 6. Hitung total produk setelah search dan filter.
        int totalItems = result.Count();

        // 7. Hitung total halaman.
        int totalPages = (int)Math.Ceiling(
            totalItems / (double)pageSize
        );

        // 8. Pastikan halaman tidak melebihi jumlah halaman tersedia.
        if (totalPages == 0)
        {
            page = 1;
        }
        else
        {
            page = Math.Min(page, totalPages);
        }

        // 9. Pagination dilakukan paling akhir.
        List<Product> pagedProducts = result
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        // 10. Kirim respons ke frontend.
        return Ok(new
        {
            items = pagedProducts,
            totalItems,
            currentPage = page,
            pageSize,
            totalPages
        });
    }


    // GET: api/products/3
    // Mengambil detail satu produk berdasarkan ID.
    [HttpGet("{id:int}")]
    public ActionResult<Product> GetProductById(int id)
    {
        var product = products.FirstOrDefault(p => p.Id == id);

        if (product == null)
        {
            return NotFound(new
            {
                message = $"Produk dengan ID {id} tidak ditemukan."
            });
        }

        return Ok(product);
    }



}
