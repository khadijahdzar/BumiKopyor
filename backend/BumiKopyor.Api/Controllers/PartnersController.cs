
using System.Security.Claims;

using BumiKopyor.Api.DTOs;
using BumiKopyor.Api.Models;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BumiKopyor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PartnersController : ControllerBase
{
    private static readonly object partnersLock = new();

    // DATA SEMENTARA UNTUK PENGUJIAN.
    // Nantinya data ini diganti dengan MongoDB.
    private static readonly List<Partner> partners = new()
    {
        new Partner
        {
            Id = "partner-1",
            Name = "Pak Slamet Riyadi",
            Farm = "Kebun Kopyor Dukuhseti",
            Location = "Dukuhseti, Kab. Pati",
            Land = "0,4 Hektar",
            Trees = "120 Pohon Kopyor",
            Registered = "09 Des 2026",
            Image = "/assets/budidaya-kopyor.jpeg",
            Documents = new()
            {
                "KTP Terunggah",
                "Surat Lahan Lengkap",
                "Foto Kebun & Koordinat"
            },
            Status = "Menunggu Verifikasi"
        },

        new Partner
        {
            Id = "partner-2",
            Name = "Ibu Dewi Lestari",
            Farm = "Sentra Kopyor Tayu",
            Location = "Tayu, Kab. Pati",
            Land = "0,8 Hektar",
            Trees = "75 Pohon Kopyor Wulung",
            Registered = "08 Des 2026",
            Image = "/assets/kelapa-kopyor-segar.jpeg",
            Documents = new()
            {
                "KTP Terunggah",
                "Surat Lahan Lengkap",
                "Foto Kebun & Koordinat"
            },
            Status = "Menunggu Verifikasi"
        },

        new Partner
        {
            Id = "partner-3",
            Name = "Mas Arif Budiman",
            Farm = "Kebun Genjah Margoyoso",
            Location = "Margoyoso, Kab. Pati",
            Land = "2,1 Hektar",
            Trees = "180 Pohon Kopyor Genjah",
            Registered = "07 Des 2026",
            Image = "/assets/hero-section.jpeg",
            Documents = new()
            {
                "KTP Terunggah",
                "Surat Lahan Lengkap",
                "Foto Kebun & Koordinat"
            },
            Status = "Menunggu Verifikasi"
        }
    };

    // GET: api/partners/admin
    // Mengambil seluruh data mitra untuk halaman admin.
    [HttpGet("admin")]
    [Authorize(Roles = "admin")]
    public ActionResult<List<Partner>> GetAdminPartners()
    {
        List<Partner> result;

        lock (partnersLock)
        {
            result = partners
                .OrderBy(p => p.Registered)
                .Select(ClonePartner)
                .ToList();
        }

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
        Partner? updatedPartner;

        string? adminEmail =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.Identity?.Name;

        lock (partnersLock)
        {
            Partner? existingPartner = partners.FirstOrDefault(
                p => p.Id == id
            );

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

            updatedPartner = ClonePartner(existingPartner);
        }

        return Ok(updatedPartner);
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

            Land = partner.Land,
            Trees = partner.Trees,

            Registered = partner.Registered,

            Image = partner.Image,

            Documents = partner.Documents.ToList(),

            Status = partner.Status,

            ReviewedBy = partner.ReviewedBy,
            ReviewedAt = partner.ReviewedAt
        };
    }
}
