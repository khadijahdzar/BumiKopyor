// backend/BumiKopyor.Api/DTOs/ProductWriteRequest.cs
using System.ComponentModel.DataAnnotations;
using BumiKopyor.Api.Models;

namespace BumiKopyor.Api.DTOs;

public class ProductWriteRequest
{
    [Required]
    [StringLength(150)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;

    [Range(typeof(decimal), "0.01", "999999999")]
    public decimal Price { get; set; }

    [Required]
    [StringLength(100)]
    public string PriceLabel { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string Unit { get; set; } = string.Empty;

    [Required]
    [StringLength(150)]
    public string UnitDetail { get; set; } = string.Empty;

    [Required]
    [StringLength(120)]
    public string Farmer { get; set; } = string.Empty;

    [Required]
    [StringLength(120)]
    public string Location { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Category { get; set; } = string.Empty;

    public List<string> Tags { get; set; } = [];

    public List<ProductBadge> Badges { get; set; } = [];

    [Required]
    [RegularExpression(
        "^(available|preorder|inactive)$",
        ErrorMessage = "StockStatus harus available, preorder, atau inactive."
    )]
    public string StockStatus { get; set; } = "available";

    [StringLength(150)]
    public string ImageLabel { get; set; } = string.Empty;

    [StringLength(500)]
    public string Image { get; set; } = string.Empty;
}