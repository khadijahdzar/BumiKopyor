// backend/BumiKopyor.Api/Controllers/ProductsController.cs
using BumiKopyor.Api.DTOs;
using BumiKopyor.Api.Models;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BumiKopyor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public partial class ProductsController : ControllerBase
{
    private static readonly object productsLock = new();

    // ==========================================
    // DATA PRODUK
    // ==========================================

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

    // ==========================================
    // PUBLIC PRODUCT ENDPOINTS
    // ==========================================

    // GET: api/products
    // Response tetap berbentuk object:
    // items, totalItems, currentPage, pageSize, totalPages.
    [HttpGet]
    [AllowAnonymous]
    public ActionResult<object> GetProducts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] string? category = null,
        [FromQuery] string? sortBy = "popular")
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        List<Product> productSnapshot;

        // Salin data saat berada di dalam lock.
        // Query selanjutnya dilakukan pada snapshot.
        lock (productsLock)
        {
            productSnapshot = products
                .Select(CloneProduct)
                .ToList();
        }

        IEnumerable<Product> result = productSnapshot
            .Where(p => !string.Equals(
                p.StockStatus,
                "inactive",
                StringComparison.OrdinalIgnoreCase
            ));

        // SEARCH
        if (!string.IsNullOrWhiteSpace(search))
        {
            string keyword = search.Trim();

            result = result.Where(p =>
                ContainsText(p.Name, keyword) ||
                ContainsText(p.Description, keyword) ||
                ContainsText(p.Farmer, keyword) ||
                ContainsText(p.Location, keyword)
            );
        }

        // FILTER KATEGORI
        if (!string.IsNullOrWhiteSpace(category) &&
            !string.Equals(
                category.Trim(),
                "Semua Produk",
                StringComparison.OrdinalIgnoreCase))
        {
            string selectedCategory = category.Trim();

            result = result.Where(p =>
                string.Equals(
                    p.Category,
                    selectedCategory,
                    StringComparison.OrdinalIgnoreCase
                )
            );
        }

        // SORTING
        result = (sortBy ?? "popular").Trim().ToLowerInvariant() switch
        {
            "price-asc" or "price-low" =>
                result.OrderBy(p => p.Price),

            "price-desc" or "price-high" =>
                result.OrderByDescending(p => p.Price),

            "rating" =>
                result.OrderByDescending(p => p.Rating),

            "newest" =>
                result.OrderByDescending(p => p.Id),

            "popular" or "reviews" =>
                result.OrderByDescending(p => p.Reviews),

            _ =>
                result.OrderByDescending(p => p.Reviews)
        };

        // Hitung jumlah produk sebelum pagination.
        int totalItems = result.Count();

        int totalPages = (int)Math.Ceiling(
            totalItems / (double)pageSize
        );

        // Pastikan page tidak melebihi total halaman.
        if (totalPages == 0)
        {
            page = 1;
        }
        else
        {
            page = Math.Min(page, totalPages);
        }

        // Ambil produk sesuai halaman.
        List<Product> pagedProducts = result
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        // PENTING:
        // Jangan mengubah response ini menjadi array langsung.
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
    // Mengambil detail produk aktif berdasarkan ID.
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public ActionResult<Product> GetProductById(int id)
    {
        Product? product;

        lock (productsLock)
        {
            Product? existingProduct = products.FirstOrDefault(
                p => p.Id == id
            );

            product = existingProduct == null
                ? null
                : CloneProduct(existingProduct);
        }

        if (product == null ||
            string.Equals(
                product.StockStatus,
                "inactive",
                StringComparison.OrdinalIgnoreCase))
        {
            return NotFound(new
            {
                message = $"Produk dengan ID {id} tidak ditemukan."
            });
        }

        return Ok(product);
    }

    // ==========================================
    // ADMIN PRODUCT ENDPOINTS
    // ==========================================

    // GET: api/products/admin
    // Mengambil semua produk termasuk inactive.
    [HttpGet("admin")]
    [Authorize(Roles = "admin")]
    public ActionResult<List<Product>> GetAdminProducts()
    {
        List<Product> result;

        lock (productsLock)
        {
            result = products
                .OrderBy(p => p.Id)
                .Select(CloneProduct)
                .ToList();
        }

        return Ok(result);
    }

    // POST: api/products
    // Menambahkan produk baru.
    [HttpPost]
    [Authorize(Roles = "admin")]
    public ActionResult<Product> CreateProduct(
        [FromBody] ProductWriteRequest request)
    {
        if (request == null)
        {
            return BadRequest(new
            {
                message = "Data produk wajib diisi."
            });
        }

        // Produk baru hanya boleh available atau preorder.
        if (!IsValidNewProductStatus(request.StockStatus))
        {
            return BadRequest(new
            {
                message = "Produk baru harus berstatus available atau preorder."
            });
        }

        Product product;

        lock (productsLock)
        {
            int nextId = products.Count == 0
                ? 1
                : products.Max(p => p.Id) + 1;

            product = new Product
            {
                Id = nextId,
                Rating = 0,
                Reviews = 0,
                Wishlist = false
            };

            ApplyProductRequest(product, request);

            products.Add(product);

            // Buat salinan sebelum keluar dari lock.
            product = CloneProduct(product);
        }

        return CreatedAtAction(
            nameof(GetProductById),
            new { id = product.Id },
            product
        );
    }

    // PUT: api/products/3
    // Memperbarui informasi produk.
    [HttpPut("{id:int}")]
    [Authorize(Roles = "admin")]
    public ActionResult<Product> UpdateProduct(
        int id,
        [FromBody] ProductWriteRequest request)
    {
        if (request == null)
        {
            return BadRequest(new
            {
                message = "Data produk wajib diisi."
            });
        }

        // Perubahan status melalui PUT tetap menggunakan
        // status produk yang valid.
        if (!IsValidNewProductStatus(request.StockStatus))
        {
            return BadRequest(new
            {
                message = "StockStatus harus available atau preorder. Gunakan endpoint status untuk menonaktifkan produk."
            });
        }

        Product? updatedProduct;

        lock (productsLock)
        {
            Product? existingProduct = products.FirstOrDefault(
                p => p.Id == id
            );

            if (existingProduct == null)
            {
                return NotFound(new
                {
                    message = $"Produk dengan ID {id} tidak ditemukan."
                });
            }

            // Id, Rating, Reviews, dan Wishlist tidak diubah.
            ApplyProductRequest(existingProduct, request);

            updatedProduct = CloneProduct(existingProduct);
        }

        return Ok(updatedProduct);
    }

    // PATCH: api/products/3/status
    // Mengubah status produk.
    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "admin")]
    public ActionResult<Product> UpdateProductStatus(
        int id,
        [FromBody] ProductStatusRequest request)
    {
        if (request == null ||
            string.IsNullOrWhiteSpace(request.StockStatus))
        {
            return BadRequest(new
            {
                message = "StockStatus wajib diisi."
            });
        }

        string normalizedStatus = request.StockStatus
            .Trim()
            .ToLowerInvariant();

        // Hanya tiga status ini yang diperbolehkan.
        if (normalizedStatus != "available" &&
            normalizedStatus != "preorder" &&
            normalizedStatus != "inactive")
        {
            return BadRequest(new
            {
                message = "StockStatus harus available, preorder, atau inactive."
            });
        }

        Product? updatedProduct;

        lock (productsLock)
        {
            Product? existingProduct = products.FirstOrDefault(
                p => p.Id == id
            );

            if (existingProduct == null)
            {
                return NotFound(new
                {
                    message = $"Produk dengan ID {id} tidak ditemukan."
                });
            }

            existingProduct.StockStatus = normalizedStatus;

            updatedProduct = CloneProduct(existingProduct);
        }

        return Ok(updatedProduct);
    }

    // DELETE: api/products/3
    // Soft delete: produk dinonaktifkan, tidak dihapus permanen.
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "admin")]
    public ActionResult<object> DeleteProduct(int id)
    {
        Product? updatedProduct;

        lock (productsLock)
        {
            Product? existingProduct = products.FirstOrDefault(
                p => p.Id == id
            );

            if (existingProduct == null)
            {
                return NotFound(new
                {
                    message = $"Produk dengan ID {id} tidak ditemukan."
                });
            }

            existingProduct.StockStatus = "inactive";

            updatedProduct = CloneProduct(existingProduct);
        }

        return Ok(new
        {
            message = "Produk berhasil dinonaktifkan.",
            product = updatedProduct
        });
    }

    // ==========================================
    // HELPER METHODS
    // ==========================================

    // Memeriksa status untuk POST dan PUT.
    private static bool IsValidNewProductStatus(string? status)
    {
        if (string.IsNullOrWhiteSpace(status))
        {
            return false;
        }

        string normalizedStatus = status.Trim().ToLowerInvariant();

        return normalizedStatus == "available" ||
               normalizedStatus == "preorder";
    }

    // Membantu pencarian dengan aman.
    private static bool ContainsText(
        string? source,
        string keyword)
    {
        return !string.IsNullOrEmpty(source) &&
               source.Contains(
                   keyword,
                   StringComparison.OrdinalIgnoreCase
               );
    }

    // Memindahkan data yang boleh diedit dari request ke model.
    private static void ApplyProductRequest(
        Product product,
        ProductWriteRequest request)
    {
        product.Name = request.Name?.Trim() ?? string.Empty;
        product.Description = request.Description?.Trim() ?? string.Empty;

        product.Price = request.Price;
        product.PriceLabel = request.PriceLabel?.Trim() ?? string.Empty;
        product.Unit = request.Unit?.Trim() ?? string.Empty;
        product.UnitDetail = request.UnitDetail?.Trim() ?? string.Empty;

        product.Farmer = request.Farmer?.Trim() ?? string.Empty;
        product.Location = request.Location?.Trim() ?? string.Empty;
        product.Category = request.Category?.Trim() ?? string.Empty;

        product.Tags = request.Tags?
            .Where(tag => !string.IsNullOrWhiteSpace(tag))
            .Select(tag => tag.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList() ?? [];

        product.Badges = request.Badges?
            .Where(badge =>
                badge != null &&
                !string.IsNullOrWhiteSpace(badge.Label))
            .Select(badge => new ProductBadge
            {
                Label = badge.Label.Trim(),
                Variant = string.IsNullOrWhiteSpace(badge.Variant)
                    ? "green"
                    : badge.Variant.Trim()
            })
            .ToList() ?? [];

        product.StockStatus = request.StockStatus
            .Trim()
            .ToLowerInvariant();

        product.ImageLabel = request.ImageLabel?.Trim() ?? string.Empty;
        product.Image = request.Image?.Trim() ?? string.Empty;
    }

    // Membuat salinan produk agar data List tidak dikirim langsung.
    // Termasuk membuat salinan baru untuk Tags dan Badges.
    private static Product CloneProduct(Product product)
    {
        return new Product
        {
            Id = product.Id,

            Name = product.Name,
            Description = product.Description,

            Price = product.Price,
            PriceLabel = product.PriceLabel,
            Unit = product.Unit,
            UnitDetail = product.UnitDetail,

            Rating = product.Rating,
            Reviews = product.Reviews,

            Badges = product.Badges?
                .Select(badge => new ProductBadge
                {
                    Label = badge.Label,
                    Variant = badge.Variant
                })
                .ToList() ?? [],

            Farmer = product.Farmer,
            Location = product.Location,
            Category = product.Category,

            Tags = product.Tags?.ToList() ?? [],

            Wishlist = product.Wishlist,
            StockStatus = product.StockStatus,
            ImageLabel = product.ImageLabel,
            Image = product.Image
        };
    }
}
