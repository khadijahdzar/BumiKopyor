// backend/BumiKopyor.Api/models/EducationArticle.cs
using MongoDB.Bson.Serialization.Attributes;

namespace BumiKopyor.Api.Models;

[BsonIgnoreExtraElements]
public class EducationArticle
{
    public int Id { get; set; }

    // Data utama artikel.
    public string Title { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;

    // Properti yang digunakan halaman edukasi publik.
    public string Tag { get; set; } = string.Empty;
    public string Read { get; set; } = string.Empty;
    public string Excerpt { get; set; } = string.Empty;

    // Properti yang digunakan halaman admin.
    public string Readers { get; set; } = "0 dibaca";
    public string Author { get; set; } = "Tim BumiKopyor";
    public string Date { get; set; } = string.Empty;

    // Terbit atau Draft.
    public string Status { get; set; } = "Draft";

    // Path gambar artikel.
    public string Image { get; set; } = string.Empty;
}
