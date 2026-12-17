// backend/BumiKopyor.Api/Controllers/ProductsController.Payment.cs
using BumiKopyor.Api.Models;
using BumiKopyor.Api.Services;
using MongoDB.Driver;

namespace BumiKopyor.Api.Controllers;

public partial class ProductsController
{
    public static Product? FindProductForCheckout(
        MongoDbContext dbContext,
        int id)
    {
        Product? existingProduct = dbContext.Products
            .Find(p => p.Id == id)
            .FirstOrDefault();

        if (existingProduct == null)
        {
            return null;
        }

        if (string.Equals(
            existingProduct.StockStatus,
            "inactive",
            StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        return existingProduct;
    }
}
