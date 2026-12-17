
// backend/BumiKopyor.Api/DTOs/ProductWriteRequest.cs

using System.ComponentModel.DataAnnotations;
using BumiKopyor.Api.Models;

namespace BumiKopyor.Api.DTOs;

public class ProductWriteRequest
{
    [Required(ErrorMessage = "Nama produk wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Nama produk tidak boleh hanya berisi spasi.")]
    [StringLength(150)]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Deskripsi produk wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Deskripsi produk tidak boleh hanya berisi spasi.")]
    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;

    [Range(typeof(decimal), "0.01", "999999999",
        ErrorMessage = "Harga produk harus lebih dari 0 dan maksimal 999999999.")]
    public decimal Price { get; set; }

    [Range(0, 10000000, ErrorMessage = "Stok tidak boleh kurang dari 0.")]
    public int Stock { get; set; }

    [Required(ErrorMessage = "Label harga wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Label harga tidak boleh hanya berisi spasi.")]
    [StringLength(100)]
    public string PriceLabel { get; set; } = string.Empty;

    [Required(ErrorMessage = "Satuan produk wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Satuan produk tidak boleh hanya berisi spasi.")]
    [StringLength(50)]
    public string Unit { get; set; } = string.Empty;

    [Required(ErrorMessage = "Detail satuan wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Detail satuan tidak boleh hanya berisi spasi.")]
    [StringLength(150)]
    public string UnitDetail { get; set; } = string.Empty;

    [Required(ErrorMessage = "Nama petani wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Nama petani tidak boleh hanya berisi spasi.")]
    [StringLength(120)]
    public string Farmer { get; set; } = string.Empty;

    [Required(ErrorMessage = "Lokasi produk wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Lokasi tidak boleh hanya berisi spasi.")]
    [StringLength(120)]
    public string Location { get; set; } = string.Empty;

    [Required(ErrorMessage = "Kategori produk wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Kategori tidak boleh hanya berisi spasi.")]
    [StringLength(100)]
    public string Category { get; set; } = string.Empty;

    public List<string> Tags { get; set; } = [];

    public List<ProductBadge> Badges { get; set; } = [];

    [Required(ErrorMessage = "Status produk wajib diisi.")]
    [RegularExpression(
        @"(?i)^\s*(available|preorder|inactive)\s*$",
        ErrorMessage = "StockStatus harus available, preorder, atau inactive."
    )]
    public string StockStatus { get; set; } = "available";

    [StringLength(150)]
    public string ImageLabel { get; set; } = string.Empty;

    [StringLength(500)]
    public string Image { get; set; } = string.Empty;
}
