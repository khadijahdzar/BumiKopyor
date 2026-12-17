
using System.Security.Claims;

using BumiKopyor.Api.DTOs;
using BumiKopyor.Api.Models;
using BumiKopyor.Api.Services;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;

namespace BumiKopyor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PartnersController : ControllerBase
{
    private readonly IMongoCollection<Partner> _partners;

    public PartnersController(MongoDbContext dbContext)
    {
        _partners = dbContext.Partners;
    }

    [HttpGet]
    [AllowAnonymous]
    public IActionResult GetPublicPartners()
    {
        var result = _partners
            .Find(p => p.Status == "Terverifikasi")
            .SortBy(p => p.Name)
            .Project(p => new
            {
                id = p.Id,
                name = p.Name,
                farm = p.Farm,
                location = p.Location,
                address = p.Address,
                phone = p.Phone,
                focus = p.Focus,
                trees = p.Trees,
                image = p.Image,
                latitude = p.Latitude,
                longitude = p.Longitude,
                tags = p.Tags
            })
            .ToList();

        return Ok(result);
    }


    // GET: api/partners/admin
    // Mengambil seluruh data mitra untuk halaman admin.
    [HttpGet("admin")]
    [Authorize(Roles = "admin")]
    public ActionResult<List<Partner>> GetAdminPartners()
    {
        var result = _partners
            .Find(FilterDefinition<Partner>.Empty)
            .SortBy(p => p.Registered)
            .ToList();

        return Ok(result);
    }

    // PATCH: api/partners/partner-1/status
    // Menyetujui atau menolak pendaftaran mitra.
    [HttpPatch("{id}/status")]
    [Authorize(Roles = "admin")]
    public ActionResult<Partner> UpdatePartnerStatus(
        string id,
        [FromBody] PartnerStatusRequest request)
    {
        string? adminEmail =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.Identity?.Name;

        var filter = Builders<Partner>.Filter.Eq(p => p.Id, id);
        var existingPartner = _partners.Find(filter).FirstOrDefault();

        if (existingPartner == null)
        {
            return NotFound(new
            {
                message = $"Mitra dengan ID {id} tidak ditemukan."
            });
        }

        // Hanya pengajuan yang masih menunggu yang dapat diproses.
        if (existingPartner.Status != "Menunggu Verifikasi")
        {
            return Conflict(new
            {
                message = "Pendaftaran mitra ini sudah diproses sebelumnya."
            });
        }

        string status = request.Status.Trim();

        if (status != "Terverifikasi" && status != "Ditolak")
        {
            return BadRequest(new
            {
                message = "Status verifikasi tidak valid."
            });
        }

        existingPartner.Status = status;

        // Mencatat administrator yang melakukan keputusan.
        existingPartner.ReviewedBy = adminEmail;

        // Mencatat waktu keputusan.
        existingPartner.ReviewedAt = DateTime.UtcNow;

        _partners.ReplaceOne(filter, existingPartner);

        return Ok(existingPartner);
    }

    // POST: api/partners
    // Menambahkan data mitra baru ke MongoDB.
    [HttpPost]
    [Authorize(Roles = "admin")]
    public ActionResult<Partner> CreatePartner([FromBody] Partner request)
    {
        if (string.IsNullOrWhiteSpace(request.Name) || string.IsNullOrWhiteSpace(request.Farm))
        {
            return BadRequest(new { message = "Nama mitra dan nama kebun wajib diisi." });
        }

        if (!HasValidCoordinates(request.Latitude, request.Longitude))
        {
            return BadRequest(new { message = "Latitude dan longitude harus diisi berpasangan dengan koordinat yang valid." });
        }

        var partner = new Partner
        {
            Id = string.IsNullOrWhiteSpace(request.Id) ? $"partner-{Guid.NewGuid():N}"[..16] : request.Id.Trim(),
            Name = request.Name.Trim(),
            Farm = request.Farm.Trim(),
            Location = request.Location?.Trim() ?? string.Empty,
            Address = request.Address?.Trim() ?? string.Empty,
            Land = request.Land?.Trim() ?? string.Empty,
            Trees = request.Trees?.Trim() ?? string.Empty,
            Phone = request.Phone?.Trim() ?? string.Empty,
            Focus = request.Focus?.Trim() ?? string.Empty,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            Tags = request.Tags ?? [],
            Registered = string.IsNullOrWhiteSpace(request.Registered)
                ? DateTime.UtcNow.ToString("dd MMM yyyy")
                : request.Registered.Trim(),
            Image = request.Image?.Trim() ?? string.Empty,
            Documents = request.Documents ?? [],
            Status = string.IsNullOrWhiteSpace(request.Status) ? "Menunggu Verifikasi" : request.Status.Trim()
        };

        _partners.InsertOne(partner);
        return CreatedAtAction(nameof(GetAdminPartners), null, partner);
    }

    // PUT: api/partners/{id}
    // Memperbarui data mitra di MongoDB.
    [HttpPut("{id}")]
    [Authorize(Roles = "admin")]
    public ActionResult<Partner> UpdatePartner(string id, [FromBody] Partner request)
    {
        var filter = Builders<Partner>.Filter.Eq(p => p.Id, id);
        var existing = _partners.Find(filter).FirstOrDefault();
        if (existing == null)
        {
            return NotFound(new { message = $"Mitra dengan ID {id} tidak ditemukan." });
        }

        var latitude = request.Latitude ?? existing.Latitude;
        var longitude = request.Longitude ?? existing.Longitude;
        if (!HasValidCoordinates(latitude, longitude))
        {
            return BadRequest(new { message = "Latitude dan longitude harus diisi berpasangan dengan koordinat yang valid." });
        }

        existing.Name = string.IsNullOrWhiteSpace(request.Name) ? existing.Name : request.Name.Trim();
        existing.Farm = string.IsNullOrWhiteSpace(request.Farm) ? existing.Farm : request.Farm.Trim();
        existing.Location = request.Location?.Trim() ?? existing.Location;
        existing.Address = request.Address?.Trim() ?? existing.Address;
        existing.Land = request.Land?.Trim() ?? existing.Land;
        existing.Trees = request.Trees?.Trim() ?? existing.Trees;
        existing.Phone = request.Phone?.Trim() ?? existing.Phone;
        existing.Focus = request.Focus?.Trim() ?? existing.Focus;
        existing.Latitude = latitude;
        existing.Longitude = longitude;
        if (request.Tags != null)
        {
            existing.Tags = request.Tags;
        }
        existing.Image = request.Image?.Trim() ?? existing.Image;
        if (request.Documents != null)
        {
            existing.Documents = request.Documents;
        }

        _partners.ReplaceOne(filter, existing);
        return Ok(existing);
    }

    // DELETE: api/partners/{id}
    // Menghapus data mitra dari MongoDB.
    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public ActionResult<object> DeletePartner(string id)
    {
        var result = _partners.DeleteOne(p => p.Id == id);
        if (result.DeletedCount == 0)
        {
            return NotFound(new { message = $"Mitra dengan ID {id} tidak ditemukan." });
        }

        return Ok(new { message = "Mitra berhasil dihapus.", id });
    }

    // HELPER METHOD
    // Membuat salinan data agar List tidak dikirim secara langsung.
    private static Partner ClonePartner(Partner partner)
    {
        return new Partner
        {
            Id = partner.Id,

            Name = partner.Name,
            Farm = partner.Farm,
            Location = partner.Location,
            Address = partner.Address,

            Land = partner.Land,
            Trees = partner.Trees,
            Phone = partner.Phone,
            Focus = partner.Focus,
            Latitude = partner.Latitude,
            Longitude = partner.Longitude,
            Tags = partner.Tags.ToList(),

            Registered = partner.Registered,

            Image = partner.Image,

            Documents = partner.Documents.ToList(),

            Status = partner.Status,

            ReviewedBy = partner.ReviewedBy,
            ReviewedAt = partner.ReviewedAt
        };
    }

    private static bool HasValidCoordinates(double? latitude, double? longitude)
    {
        return (!latitude.HasValue && !longitude.HasValue) ||
            (latitude >= -90 && latitude <= 90 &&
             longitude >= -180 && longitude <= 180);
    }
}
