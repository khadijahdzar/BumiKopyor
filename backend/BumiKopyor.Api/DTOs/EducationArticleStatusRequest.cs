// backend/BumiKopyor.Api/DTOs/EducationArticleStatusRequest.cs
using System.ComponentModel.DataAnnotations;

namespace BumiKopyor.Api.DTOs;

public class EducationArticleStatusRequest
{
    [Required]
    public string Status { get; set; } = string.Empty;
}
