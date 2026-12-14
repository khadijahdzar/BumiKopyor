// backend/BumiKopyor.Api/DTOs/GoogleLoginRequest.cs
using System.ComponentModel.DataAnnotations;

namespace BumiKopyor.Api.DTOs;

public class GoogleLoginRequest
{
    [Required]
    [MaxLength(10000)]
    public string Credential { get; set; } = string.Empty;
}