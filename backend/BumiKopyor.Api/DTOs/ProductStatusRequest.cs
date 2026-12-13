
// backend/BumiKopyor.Api/DTOs/ProductStatusRequest.cs

using System.ComponentModel.DataAnnotations;

namespace BumiKopyor.Api.DTOs;

public class ProductStatusRequest
{
    [Required(ErrorMessage = "Status produk wajib diisi.")]
    [RegularExpression(
        @"(?i)^\s*(available|preorder|inactive)\s*$",
        ErrorMessage = "StockStatus harus available, preorder, atau inactive."
    )]
    public string StockStatus { get; set; } = string.Empty;
}
