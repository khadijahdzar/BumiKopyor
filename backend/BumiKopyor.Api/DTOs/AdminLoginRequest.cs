// backend/BumiKopyor.Api/DTOs/AdminLoginRequest.cs
using System.ComponentModel.DataAnnotations;

namespace BumiKopyor.Api.DTOs;

public class AdminLoginRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(256)]
    public string Password { get; set; } = string.Empty;
}