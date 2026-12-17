// backend/BumiKopyor.Api/Controllers/EducationController.cs
using System.Globalization;

using BumiKopyor.Api.DTOs;
using BumiKopyor.Api.Models;
using BumiKopyor.Api.Services;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;

namespace BumiKopyor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EducationController : ControllerBase
{
    private readonly IMongoCollection<EducationArticle> _articles;

    public EducationController(MongoDbContext dbContext)
    {
        _articles = dbContext.EducationArticles;
    }


    // =========================================================
    // PUBLIC EDUCATION ENDPOINTS
    // =========================================================

    // GET: api/education
    // Mengambil seluruh artikel yang berstatus Terbit.
    [HttpGet]
    [AllowAnonymous]
    public ActionResult<List<EducationArticle>> GetArticles()
    {
        var result = _articles
            .Find(a => a.Status == "Terbit" || a.Status == "terbit")
            .SortByDescending(a => a.Id)
            .ToList();

        return Ok(result);
    }

    // GET: api/education/1
    // Mengambil detail artikel yang sudah diterbitkan.
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public ActionResult<EducationArticle> GetArticleById(int id)
    {
        var article = _articles.Find(a => a.Id == id).FirstOrDefault();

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
        var result = _articles
            .Find(FilterDefinition<EducationArticle>.Empty)
            .SortByDescending(a => a.Id)
            .ToList();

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

        var lastArticle = _articles
            .Find(FilterDefinition<EducationArticle>.Empty)
            .SortByDescending(a => a.Id)
            .FirstOrDefault();

        int nextId = lastArticle == null ? 1 : lastArticle.Id + 1;

        var article = new EducationArticle
        {
            Id = nextId
        };

        ApplyEducationArticleRequest(
            article,
            request,
            status
        );

        _articles.InsertOne(article);

        return CreatedAtAction(
            nameof(GetAdminArticles),
            null,
            article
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

        var filter = Builders<EducationArticle>.Filter.Eq(a => a.Id, id);
        var existingArticle = _articles.Find(filter).FirstOrDefault();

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

        _articles.ReplaceOne(filter, existingArticle);

        return Ok(existingArticle);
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

        var filter = Builders<EducationArticle>.Filter.Eq(a => a.Id, id);
        var existingArticle = _articles.Find(filter).FirstOrDefault();

        if (existingArticle == null)
        {
            return NotFound(new
            {
                message = $"Artikel dengan ID {id} tidak ditemukan."
            });
        }

        existingArticle.Status = status;
        existingArticle.Date = FormatDate();

        _articles.ReplaceOne(filter, existingArticle);

        return Ok(existingArticle);
    }

    // DELETE: api/education/1
    // Menghapus artikel dari daftar backend.
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "admin")]
    public ActionResult<object> DeleteArticle(int id)
    {
        var result = _articles.DeleteOne(a => a.Id == id);

        if (result.DeletedCount == 0)
        {
            return NotFound(new
            {
                message = $"Artikel dengan ID {id} tidak ditemukan."
            });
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
