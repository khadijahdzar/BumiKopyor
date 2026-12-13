
// backend/BumiKopyor.Api/DTOs/EducationArticleWriteRequest.cs

using System.ComponentModel.DataAnnotations;

namespace BumiKopyor.Api.DTOs;

public class EducationArticleWriteRequest
{
    [Required(ErrorMessage = "Judul artikel wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Judul artikel tidak boleh hanya berisi spasi.")]
    [StringLength(120, MinimumLength = 3)]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Kategori artikel wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Kategori tidak boleh hanya berisi spasi.")]
    [StringLength(60, MinimumLength = 2)]
    public string Category { get; set; } = string.Empty;

    [Required(ErrorMessage = "Deskripsi artikel wajib diisi.")]
    [RegularExpression(@".*\S.*", ErrorMessage = "Deskripsi tidak boleh hanya berisi spasi.")]
    [StringLength(300, MinimumLength = 5)]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Konten artikel wajib diisi.")]
    [RegularExpression(@"(?s).*\S.*", ErrorMessage = "Konten tidak boleh hanya berisi spasi.")]
    [StringLength(20000, MinimumLength = 10)]
    public string Content { get; set; } = string.Empty;

    public string? Tag { get; set; }

    public string? Read { get; set; }

    public string? Excerpt { get; set; }

    public string? Readers { get; set; }

    public string? Author { get; set; }

    public string Status { get; set; } = "Draft";

    public string? Image { get; set; }
}
