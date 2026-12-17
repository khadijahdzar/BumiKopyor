using System.ComponentModel.DataAnnotations;

namespace BumiKopyor.Api.DTOs;

public class UserRegisterRequest
{
    [Required(ErrorMessage = "Nama wajib diisi.")]
    [MinLength(2, ErrorMessage = "Nama minimal 2 karakter.")]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email wajib diisi.")]
    [EmailAddress(ErrorMessage = "Format email tidak valid.")]
    public string Email { get; set; } = string.Empty;

    public string? Phone { get; set; }

    [Required(ErrorMessage = "Password wajib diisi.")]
    [MinLength(6, ErrorMessage = "Password minimal 6 karakter.")]
    public string Password { get; set; } = string.Empty;
}
