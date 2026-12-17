// backend/BumiKopyor.Api/Controllers/ProductsController.cs
using BumiKopyor.Api.DTOs;
using BumiKopyor.Api.Models;
using BumiKopyor.Api.Services;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;

namespace BumiKopyor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public partial class ProductsController : ControllerBase
{
    private readonly IMongoCollection<Product> _products;

    public ProductsController(MongoDbContext dbContext)
    {
        _products = dbContext.Products;
    }


    // ==========================================
    // PUBLIC PRODUCT ENDPOINTS
    // ==========================================

    // GET: api/products
    // Response tetap berbentuk object:
    // items, totalItems, currentPage, pageSize, totalPages.
    [HttpGet]
    [AllowAnonymous]
    public ActionResult<object> GetProducts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] string? category = null,
        [FromQuery] string? sortBy = "popular")
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        List<Product> productSnapshot = _products
            .Find(FilterDefinition<Product>.Empty)
            .ToList();

        IEnumerable<Product> result = productSnapshot
            .Where(p => !string.Equals(
                p.StockStatus,
                "inactive",
                StringComparison.OrdinalIgnoreCase
            ));

        // SEARCH
        if (!string.IsNullOrWhiteSpace(search))
        {
            string keyword = search.Trim();

            result = result.Where(p =>
                ContainsText(p.Name, keyword) ||
                ContainsText(p.Description, keyword) ||
                ContainsText(p.Farmer, keyword) ||
                ContainsText(p.Location, keyword)
            );
        }

        // FILTER KATEGORI
        if (!string.IsNullOrWhiteSpace(category) &&
            !string.Equals(
                category.Trim(),
                "Semua Produk",
                StringComparison.OrdinalIgnoreCase))
        {
            string selectedCategory = category.Trim();

            result = result.Where(p =>
                string.Equals(
                    p.Category,
                    selectedCategory,
                    StringComparison.OrdinalIgnoreCase
                )
            );
        }

        // SORTING
        result = (sortBy ?? "popular").Trim().ToLowerInvariant() switch
        {
            "price-asc" or "price-low" =>
                result.OrderBy(p => p.Price),

            "price-desc" or "price-high" =>
                result.OrderByDescending(p => p.Price),

            "rating" =>
                result.OrderByDescending(p => p.Rating),

            "newest" =>
                result.OrderByDescending(p => p.Id),

            "popular" or "reviews" =>
                result.OrderByDescending(p => p.Reviews),

            _ =>
                result.OrderByDescending(p => p.Reviews)
        };

        // Hitung jumlah produk sebelum pagination.
        int totalItems = result.Count();

        int totalPages = (int)Math.Ceiling(
            totalItems / (double)pageSize
        );

        // Pastikan page tidak melebihi total halaman.
        if (totalPages == 0)
        {
            page = 1;
        }
        else
        {
            page = Math.Min(page, totalPages);
        }

        // Ambil produk sesuai halaman.
        List<Product> pagedProducts = result
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        // PENTING:
        // Jangan mengubah response ini menjadi array langsung.
        return Ok(new
        {
            items = pagedProducts,
            totalItems,
            currentPage = page,
            pageSize,
            totalPages
        });
    }

    // GET: api/products/3
    // Mengambil detail produk aktif berdasarkan ID.
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public ActionResult<Product> GetProductById(int id)
    {
        var product = _products.Find(p => p.Id == id).FirstOrDefault();

        if (product == null ||
            string.Equals(
                product.StockStatus,
                "inactive",
                StringComparison.OrdinalIgnoreCase))
        {
            return NotFound(new
            {
                message = $"Produk dengan ID {id} tidak ditemukan."
            });
        }

        return Ok(product);
    }

    // ==========================================
    // ADMIN PRODUCT ENDPOINTS
    // ==========================================

    // GET: api/products/admin
    // Mengambil semua produk termasuk inactive.
    [HttpGet("admin")]
    [Authorize(Roles = "admin")]
    public ActionResult<List<Product>> GetAdminProducts()
    {
        var result = _products
            .Find(FilterDefinition<Product>.Empty)
            .SortBy(p => p.Id)
            .ToList();

        return Ok(result);
    }

    // POST: api/products
    // Menambahkan produk baru.
    [HttpPost]
    [Authorize(Roles = "admin")]
    public ActionResult<Product> CreateProduct(
        [FromBody] ProductWriteRequest request)
    {
        if (request == null)
        {
            return BadRequest(new
            {
                message = "Data produk wajib diisi."
            });
        }

        // Produk baru hanya boleh available atau preorder.
        if (!IsValidNewProductStatus(request.StockStatus))
        {
            return BadRequest(new
            {
                message = "Produk baru harus berstatus available atau preorder."
            });
        }

        var lastProduct = _products
            .Find(FilterDefinition<Product>.Empty)
            .SortByDescending(p => p.Id)
            .FirstOrDefault();

        int nextId = lastProduct == null ? 1 : lastProduct.Id + 1;

        var product = new Product
        {
            Id = nextId,
            Rating = 0,
            Reviews = 0,
            Wishlist = false
        };

        ApplyProductRequest(product, request);

        _products.InsertOne(product);

        return CreatedAtAction(
            nameof(GetProductById),
            new { id = product.Id },
            product
        );
    }

    // PUT: api/products/3
    // Memperbarui informasi produk.
    [HttpPut("{id:int}")]
    [Authorize(Roles = "admin")]
    public ActionResult<Product> UpdateProduct(
        int id,
        [FromBody] ProductWriteRequest request)
    {
        if (request == null)
        {
            return BadRequest(new
            {
                message = "Data produk wajib diisi."
            });
        }

        // Perubahan status melalui PUT tetap menggunakan
        // status produk yang valid.
        if (!IsValidNewProductStatus(request.StockStatus))
        {
            return BadRequest(new
            {
                message = "StockStatus harus available atau preorder. Gunakan endpoint status untuk menonaktifkan produk."
            });
        }

        var filter = Builders<Product>.Filter.Eq(p => p.Id, id);
        var existingProduct = _products.Find(filter).FirstOrDefault();

        if (existingProduct == null)
        {
            return NotFound(new
            {
                message = $"Produk dengan ID {id} tidak ditemukan."
            });
        }

        // Id, Rating, Reviews, dan Wishlist tidak diubah.
        ApplyProductRequest(existingProduct, request);

        _products.ReplaceOne(filter, existingProduct);

        return Ok(existingProduct);
    }

    // PATCH: api/products/3/status
    // Mengubah status produk.
    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "admin")]
    public ActionResult<Product> UpdateProductStatus(
        int id,
        [FromBody] ProductStatusRequest request)
    {
        if (request == null ||
            string.IsNullOrWhiteSpace(request.StockStatus))
        {
            return BadRequest(new
            {
                message = "StockStatus wajib diisi."
            });
        }

        string normalizedStatus = request.StockStatus
            .Trim()
            .ToLowerInvariant();

        // Hanya tiga status ini yang diperbolehkan.
        if (normalizedStatus != "available" &&
            normalizedStatus != "preorder" &&
            normalizedStatus != "inactive")
        {
            return BadRequest(new
            {
                message = "StockStatus harus available, preorder, atau inactive."
            });
        }

        var filter = Builders<Product>.Filter.Eq(p => p.Id, id);
        var existingProduct = _products.Find(filter).FirstOrDefault();

        if (existingProduct == null)
        {
            return NotFound(new
            {
                message = $"Produk dengan ID {id} tidak ditemukan."
            });
        }

        existingProduct.StockStatus = normalizedStatus;

        _products.ReplaceOne(filter, existingProduct);

        return Ok(existingProduct);
    }

    // DELETE: api/products/3
    // Soft delete: produk dinonaktifkan, tidak dihapus permanen.
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "admin")]
    public ActionResult<object> DeleteProduct(int id)
    {
        var filter = Builders<Product>.Filter.Eq(p => p.Id, id);
        var existingProduct = _products.Find(filter).FirstOrDefault();

        if (existingProduct == null)
        {
            return NotFound(new
            {
                message = $"Produk dengan ID {id} tidak ditemukan."
            });
        }

        existingProduct.StockStatus = "inactive";

        _products.ReplaceOne(filter, existingProduct);

        return Ok(new
        {
            message = "Produk berhasil dinonaktifkan.",
            product = existingProduct
        });
    }

    // ==========================================
    // HELPER METHODS
    // ==========================================

    // Memeriksa status untuk POST dan PUT.
    private static bool IsValidNewProductStatus(string? status)
    {
        if (string.IsNullOrWhiteSpace(status))
        {
            return false;
        }

        string normalizedStatus = status.Trim().ToLowerInvariant();

        return normalizedStatus == "available" ||
               normalizedStatus == "preorder";
    }

    // Membantu pencarian dengan aman.
    private static bool ContainsText(
        string? source,
        string keyword)
    {
        return !string.IsNullOrEmpty(source) &&
               source.Contains(
                   keyword,
                   StringComparison.OrdinalIgnoreCase
               );
    }

    // Memindahkan data yang boleh diedit dari request ke model.
    private static void ApplyProductRequest(
        Product product,
        ProductWriteRequest request)
    {
        product.Name = request.Name?.Trim() ?? string.Empty;
        product.Description = request.Description?.Trim() ?? string.Empty;

        product.Price = request.Price;
        product.Stock = request.Stock;
        product.PriceLabel = request.PriceLabel?.Trim() ?? string.Empty;
        product.Unit = request.Unit?.Trim() ?? string.Empty;
        product.UnitDetail = request.UnitDetail?.Trim() ?? string.Empty;

        product.Farmer = request.Farmer?.Trim() ?? string.Empty;
        product.Location = request.Location?.Trim() ?? string.Empty;
        product.Category = request.Category?.Trim() ?? string.Empty;

        product.Tags = request.Tags?
            .Where(tag => !string.IsNullOrWhiteSpace(tag))
            .Select(tag => tag.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList() ?? [];

        product.Badges = request.Badges?
            .Where(badge =>
                badge != null &&
                !string.IsNullOrWhiteSpace(badge.Label))
            .Select(badge => new ProductBadge
            {
                Label = badge.Label.Trim(),
                Variant = string.IsNullOrWhiteSpace(badge.Variant)
                    ? "green"
                    : badge.Variant.Trim()
            })
            .ToList() ?? [];

        product.StockStatus = request.StockStatus
            .Trim()
            .ToLowerInvariant();

        product.ImageLabel = request.ImageLabel?.Trim() ?? string.Empty;
        product.Image = request.Image?.Trim() ?? string.Empty;
    }

    // Membuat salinan produk agar data List tidak dikirim langsung.
    // Termasuk membuat salinan baru untuk Tags dan Badges.
    private static Product CloneProduct(Product product)
    {
        return new Product
        {
            Id = product.Id,

            Name = product.Name,
            Description = product.Description,

            Price = product.Price,
            Stock = product.Stock,
            Sold = product.Sold,
            PriceLabel = product.PriceLabel,
            Unit = product.Unit,
            UnitDetail = product.UnitDetail,

            Rating = product.Rating,
            Reviews = product.Reviews,

            Badges = product.Badges?
                .Select(badge => new ProductBadge
                {
                    Label = badge.Label,
                    Variant = badge.Variant
                })
                .ToList() ?? [],

            Farmer = product.Farmer,
            Location = product.Location,
            Category = product.Category,

            Tags = product.Tags?.ToList() ?? [],

            Wishlist = product.Wishlist,
            StockStatus = product.StockStatus,
            ImageLabel = product.ImageLabel,
            Image = product.Image
        };
    }
}
