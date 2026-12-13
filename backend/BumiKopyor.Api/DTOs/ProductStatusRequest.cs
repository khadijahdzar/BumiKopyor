
// backend/BumiKopyor.Api/DTOs/ProductStatusRequest.cs
using System.ComponentModel.DataAnnotations;

namespace BumiKopyor.Api.DTOs;

public class ProductStatusRequest
{
    [Required]
    [RegularExpression(
        "^(available|preorder|inactive)$",
        ErrorMessage = "StockStatus harus available, preorder, atau inactive."
    )]
    public string StockStatus { get; set; } = string.Empty;
}