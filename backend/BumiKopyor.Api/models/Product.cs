// backend/BumiKopyor.Api/models/Product.cs
using MongoDB.Bson.Serialization.Attributes;

namespace BumiKopyor.Api.Models;

[BsonIgnoreExtraElements]
public class Product
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public decimal Price { get; set; }
    public int Stock { get; set; }
    public int Sold { get; set; }
    public string PriceLabel { get; set; } = string.Empty;
    public string Unit { get; set; } = string.Empty;
    public string UnitDetail { get; set; } = string.Empty;

    public double Rating { get; set; }
    public int Reviews { get; set; }

    public List<ProductBadge> Badges { get; set; } = [];

    public string Farmer { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;

    public List<string> Tags { get; set; } = [];

    public bool Wishlist { get; set; }
    public string StockStatus { get; set; } = string.Empty;
    public string ImageLabel { get; set; } = string.Empty;

    // Path gambar produk
    public string Image { get; set; } = string.Empty;
}

public class ProductBadge
{
    public string Label { get; set; } = string.Empty;
    public string Variant { get; set; } = string.Empty;
}
