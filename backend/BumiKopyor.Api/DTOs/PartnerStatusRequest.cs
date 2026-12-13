
// backend/BumiKopyor.Api/DTOs/PartnerStatusRequest.cs

using System.ComponentModel.DataAnnotations;

namespace BumiKopyor.Api.DTOs;

public class PartnerStatusRequest
{
    [Required(ErrorMessage = "Status mitra wajib diisi.")]
    [RegularExpression(
        @"(?i)^\s*(Terverifikasi|Ditolak)\s*$",
        ErrorMessage = "Status hanya boleh Terverifikasi atau Ditolak."
    )]
    public string Status { get; set; } = string.Empty;
}
