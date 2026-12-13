// backend/BumiKopyor.Api/Controllers/EducationController.cs
using System.Globalization;

using BumiKopyor.Api.DTOs;
using BumiKopyor.Api.Models;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BumiKopyor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EducationController : ControllerBase
{
    private static readonly object educationArticlesLock = new();

    private static readonly List<EducationArticle> educationArticles = new()
    {
        // ARTIKEL 1
        new EducationArticle
        {
            Id = 1,
            Title = "Cara Membedakan Kopyor Asli vs Biasa",
            Category = "Dasar",
            Description = "Tanda fisik, suara, dan tekstur daging yang membedakan kelapa kopyor premium.",
            Content = """
Kelapa kopyor memiliki ciri khas yang jelas dibanding kelapa biasa.

1. Suara saat digoyang
Kopyor menghasilkan suara yang lebih "berat" dan sedikit berisik karena dagingnya sudah terlepas dari tempurung dan mengapung di dalam air.

2. Tekstur daging
Daging kopyor lembut, berserabut, dan mudah hancur. Tidak kenyal seperti kelapa biasa.

3. Warna & penampilan
Daging berwarna putih susu hingga agak transparan, sering terlihat "berbulu" halus.

4. Rasa
Lebih manis natural dan memiliki aroma khas yang lebih harum.

Tips praktis: minta penjual untuk mengocok buah di depan Anda. Jika terdengar seperti ada "pasir" atau "serbuk" di dalam, kemungkinan besar itu kopyor asli.
""",
            Tag = "Dasar",
            Read = "5 menit",
            Excerpt = "Tanda fisik, suara, dan tekstur daging yang membedakan kelapa kopyor premium.",
            Readers = "0 dibaca",
            Author = "Tim BumiKopyor",
            Date = "Update 13 Des 2026",
            Status = "Terbit",
            Image = "/assets/cara-bedakan-kopyor-asli-biasa.jpeg"
        },

        // ARTIKEL 2
        new EducationArticle
        {
            Id = 2,
            Title = "Rantai Dingin: Menjaga Kesegaran sampai Pembeli",
            Category = "Logistik",
            Description = "Praktik penanganan pasca panen agar kopyor tetap premium saat sampai di meja.",
            Content = """
Kesegaran kopyor sangat bergantung pada penanganan setelah panen.

Langkah penting:
- Panen pagi hari saat suhu masih rendah
- Simpan di tempat teduh, hindari paparan matahari langsung
- Gunakan box berinsulasi untuk pengiriman jarak jauh
- Target suhu penyimpanan ideal 10–15°C untuk kopyor segar
- Untuk daging beku, jaga suhu -18°C secara konsisten

Rantai dingin yang baik membuat tekstur dan rasa tetap premium sampai ke tangan pembeli.
""",
            Tag = "Logistik",
            Read = "7 menit",
            Excerpt = "Praktik penanganan pasca panen agar kopyor tetap premium saat sampai di meja.",
            Readers = "0 dibaca",
            Author = "Tim BumiKopyor",
            Date = "Update 13 Des 2026",
            Status = "Terbit",
            Image = "/assets/kelapa-kopyor-segar.jpeg"
        },

        // ARTIKEL 3
        new EducationArticle
        {
            Id = 3,
            Title = "Budidaya Kopyor: Varietas & Perawatan",
            Category = "Budidaya",
            Description = "Pengenalan varietas lokal Pati dan tips merawat pohon agar panen stabil.",
            Content = """
Pati dikenal sebagai salah satu sentra kopyor terbaik di Indonesia.

Varietas yang sering dijumpai:
- Kopyor Genjah
- Kopyor Wulung (kulit kemerahan)
- Kopyor Hijau lokal

Perawatan dasar:
- Jarak tanam ideal 8–9 meter
- Pemupukan organik rutin
- Pengendalian hama secara terpadu
- Penyiraman cukup di musim kemarau

Pohon kopyor mulai produktif sekitar 4–6 tahun setelah tanam, tergantung varietas dan perawatan.
""",
            Tag = "Budidaya",
            Read = "10 menit",
            Excerpt = "Pengenalan varietas lokal Pati dan tips merawat pohon agar panen stabil.",
            Readers = "0 dibaca",
            Author = "Tim BumiKopyor",
            Date = "Update 13 Des 2026",
            Status = "Terbit",
            Image = "/assets/budidaya-kopyor.jpeg"
        },

        // ARTIKEL 4
        new EducationArticle
        {
            Id = 4,
            Title = "Peluang Usaha Olahan Kopyor untuk UMKM",
            Category = "Bisnis",
            Description = "Ide produk, margin, dan tips memulai usaha es kopyor atau VCO skala kecil.",
            Content = """
Olahan kopyor memiliki potensi pasar yang baik, terutama di kota besar.

Ide produk yang populer:
- Es kopyor botolan / cup
- Daging kopyor beku vakum
- VCO (Virgin Coconut Oil)
- Selai / selai kopyor
- Bahan baku untuk dessert & pastry

Tips memulai:
- Mulai dari skala kecil dengan modal terbatas
- Fokus pada kualitas dan konsistensi rasa
- Manfaatkan media sosial untuk pemasaran
- Jalin kerja sama dengan petani mitra agar supply stabil

Margin untuk produk olahan biasanya lebih tinggi dibanding menjual buah utuh.
""",
            Tag = "Bisnis",
            Read = "8 menit",
            Excerpt = "Ide produk, margin, dan tips memulai usaha es kopyor atau VCO skala kecil.",
            Readers = "0 dibaca",
            Author = "Tim BumiKopyor",
            Date = "Update 13 Des 2026",
            Status = "Terbit",
            Image = "/assets/vco.jpeg"
        }
    };

    // =========================================================
    // PUBLIC EDUCATION ENDPOINTS
    // =========================================================

    // GET: api/education
    // Mengambil seluruh artikel yang berstatus Terbit.
    [HttpGet]
    [AllowAnonymous]
    public ActionResult<List<EducationArticle>> GetArticles()
    {
        List<EducationArticle> result;

        lock (educationArticlesLock)
        {
            result = educationArticles
                .Where(article =>
                    string.Equals(
                        article.Status,
                        "Terbit",
                        StringComparison.OrdinalIgnoreCase
                    )
                )
                .OrderByDescending(article => article.Id)
                .Select(CloneEducationArticle)
                .ToList();
        }

        return Ok(result);
    }

    // GET: api/education/1
    // Mengambil detail artikel yang sudah diterbitkan.
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public ActionResult<EducationArticle> GetArticleById(int id)
    {
        EducationArticle? article;

        lock (educationArticlesLock)
        {
            EducationArticle? existingArticle =
                educationArticles.FirstOrDefault(
                    item => item.Id == id
                );

            article = existingArticle == null
                ? null
                : CloneEducationArticle(existingArticle);
        }

        if (article == null ||
            !string.Equals(
                article.Status,
                "Terbit",
                StringComparison.OrdinalIgnoreCase
            ))
        {
            return NotFound(new
            {
                message = $"Artikel dengan ID {id} tidak ditemukan."
            });
        }

        return Ok(article);
    }

    // =========================================================
    // ADMIN EDUCATION ENDPOINTS
    // =========================================================

    // GET: api/education/admin
    // Mengambil semua artikel, termasuk Draft.
    [HttpGet("admin")]
    [Authorize(Roles = "admin")]
    public ActionResult<List<EducationArticle>> GetAdminArticles()
    {
        List<EducationArticle> result;

        lock (educationArticlesLock)
        {
            result = educationArticles
                .OrderByDescending(article => article.Id)
                .Select(CloneEducationArticle)
                .ToList();
        }

        return Ok(result);
    }

    // POST: api/education
    // Membuat artikel baru.
    [HttpPost]
    [Authorize(Roles = "admin")]
    public ActionResult<EducationArticle> CreateArticle(
        [FromBody] EducationArticleWriteRequest request)
    {
        if (!TryNormalizeStatus(request.Status, out string status))
        {
            return BadRequest(new
            {
                message = "Status artikel hanya boleh Terbit atau Draft."
            });
        }

        EducationArticle article;

        lock (educationArticlesLock)
        {
            int nextId = educationArticles.Count == 0
                ? 1
                : educationArticles.Max(item => item.Id) + 1;

            article = new EducationArticle
            {
                Id = nextId
            };

            ApplyEducationArticleRequest(
                article,
                request,
                status
            );

            educationArticles.Add(article);
        }

        return CreatedAtAction(
            nameof(GetAdminArticles),
            null,
            CloneEducationArticle(article)
        );
    }

    // PUT: api/education/1
    // Memperbarui artikel berdasarkan ID.
    [HttpPut("{id:int}")]
    [Authorize(Roles = "admin")]
    public ActionResult<EducationArticle> UpdateArticle(
        int id,
        [FromBody] EducationArticleWriteRequest request)
    {
        if (!TryNormalizeStatus(request.Status, out string status))
        {
            return BadRequest(new
            {
                message = "Status artikel hanya boleh Terbit atau Draft."
            });
        }

        EducationArticle? updatedArticle;

        lock (educationArticlesLock)
        {
            EducationArticle? existingArticle =
                educationArticles.FirstOrDefault(
                    article => article.Id == id
                );

            if (existingArticle == null)
            {
                return NotFound(new
                {
                    message = $"Artikel dengan ID {id} tidak ditemukan."
                });
            }

            ApplyEducationArticleRequest(
                existingArticle,
                request,
                status
            );

            updatedArticle = CloneEducationArticle(existingArticle);
        }

        return Ok(updatedArticle);
    }

    // PATCH: api/education/1/status
    // Mengubah status artikel menjadi Terbit atau Draft.
    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "admin")]
    public ActionResult<EducationArticle> UpdateArticleStatus(
        int id,
        [FromBody] EducationArticleStatusRequest request)
    {
        if (!TryNormalizeStatus(request.Status, out string status))
        {
            return BadRequest(new
            {
                message = "Status artikel hanya boleh Terbit atau Draft."
            });
        }

        EducationArticle? updatedArticle;

        lock (educationArticlesLock)
        {
            EducationArticle? existingArticle =
                educationArticles.FirstOrDefault(
                    article => article.Id == id
                );

            if (existingArticle == null)
            {
                return NotFound(new
                {
                    message = $"Artikel dengan ID {id} tidak ditemukan."
                });
            }

            existingArticle.Status = status;
            existingArticle.Date = FormatDate();

            updatedArticle = CloneEducationArticle(existingArticle);
        }

        return Ok(updatedArticle);
    }

    // DELETE: api/education/1
    // Menghapus artikel dari daftar backend.
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "admin")]
    public ActionResult<object> DeleteArticle(int id)
    {
        lock (educationArticlesLock)
        {
            EducationArticle? existingArticle =
                educationArticles.FirstOrDefault(
                    article => article.Id == id
                );

            if (existingArticle == null)
            {
                return NotFound(new
                {
                    message = $"Artikel dengan ID {id} tidak ditemukan."
                });
            }

            educationArticles.Remove(existingArticle);
        }

        return Ok(new
        {
            message = "Artikel berhasil dihapus.",
            id
        });
    }

    // =========================================================
    // HELPER METHODS
    // =========================================================

    // Memindahkan data dari request ke model artikel.
    private static void ApplyEducationArticleRequest(
        EducationArticle article,
        EducationArticleWriteRequest request,
        string status)
    {
        article.Title = request.Title.Trim();

        article.Category = request.Category.Trim();
        article.Tag = string.IsNullOrWhiteSpace(request.Tag)
            ? article.Category
            : request.Tag.Trim();

        article.Description = request.Description.Trim();
        article.Excerpt = string.IsNullOrWhiteSpace(request.Excerpt)
            ? article.Description
            : request.Excerpt.Trim();

        article.Content = request.Content.Trim();

        article.Read = string.IsNullOrWhiteSpace(request.Read)
            ? "5 menit"
            : request.Read.Trim();

        article.Readers = string.IsNullOrWhiteSpace(request.Readers)
            ? "0 dibaca"
            : request.Readers.Trim();

        article.Author = string.IsNullOrWhiteSpace(request.Author)
            ? "Tim BumiKopyor"
            : request.Author.Trim();

        article.Status = status;

        article.Image = request.Image?.Trim() ?? string.Empty;

        article.Date = FormatDate();
    }

    // Memastikan status hanya Terbit atau Draft.
    private static bool TryNormalizeStatus(
        string? value,
        out string status)
    {
        if (string.Equals(
            value?.Trim(),
            "Terbit",
            StringComparison.OrdinalIgnoreCase
        ))
        {
            status = "Terbit";
            return true;
        }

        if (string.Equals(
            value?.Trim(),
            "Draft",
            StringComparison.OrdinalIgnoreCase
        ))
        {
            status = "Draft";
            return true;
        }

        status = string.Empty;
        return false;
    }

    // Membuat tanggal pembaruan dengan format Indonesia.
    private static string FormatDate()
    {
        string date = DateTime.Now.ToString(
            "dd MMM yyyy",
            new CultureInfo("id-ID")
        );

        return $"Update {date}";
    }

    // Membuat salinan artikel agar data List tidak dikirim langsung.
    private static EducationArticle CloneEducationArticle(
        EducationArticle article)
    {
        return new EducationArticle
        {
            Id = article.Id,

            Title = article.Title,
            Category = article.Category,
            Description = article.Description,
            Content = article.Content,

            Tag = article.Tag,
            Read = article.Read,
            Excerpt = article.Excerpt,

            Readers = article.Readers,
            Author = article.Author,
            Date = article.Date,

            Status = article.Status,
            Image = article.Image
        };
    }
}
