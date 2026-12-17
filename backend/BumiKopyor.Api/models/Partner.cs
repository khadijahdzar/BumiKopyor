
using MongoDB.Bson.Serialization.Attributes;

namespace BumiKopyor.Api.Models;

[BsonIgnoreExtraElements]
public class Partner
{
    public string Id { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string Farm { get; set; } = string.Empty;

    public string Location { get; set; } = string.Empty;

    public string Address { get; set; } = string.Empty;

    public string Land { get; set; } = string.Empty;

    public string Trees { get; set; } = string.Empty;

    public string Phone { get; set; } = string.Empty;

    public string Focus { get; set; } = string.Empty;

    public double? Latitude { get; set; }

    public double? Longitude { get; set; }

    public List<string> Tags { get; set; } = [];

    public string Registered { get; set; } = string.Empty;

    public string Image { get; set; } = string.Empty;

    public List<string> Documents { get; set; } = [];

    public string Status { get; set; } = "Menunggu Verifikasi";

    // Catatan administrator yang melakukan verifikasi.
    public string? ReviewedBy { get; set; }

    // Waktu keputusan verifikasi.
    public DateTime? ReviewedAt { get; set; }
}
