
using System.ComponentModel.DataAnnotations;

namespace BumiKopyor.Api.DTOs;

public class PartnerStatusRequest
{
    [Required]
    [RegularExpression(
        "^(Terverifikasi|Ditolak)$",
        ErrorMessage = "Status hanya boleh Terverifikasi atau Ditolak."
    )]
    public string Status { get; set; } = string.Empty;
}
