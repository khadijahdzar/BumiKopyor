// backend/BumiKopyor.Api/Controllers/ProductsController.Payment.cs
using BumiKopyor.Api.Models;
using MongoDB.Driver;

namespace BumiKopyor.Api.Controllers;

public partial class ProductsController
{
    public static Product? FindProductForCheckout(int id)
    {
        Product? existingProduct = _staticProducts != null
            ? _staticProducts.Find(p => p.Id == id).FirstOrDefault()
            : SeedProducts.FirstOrDefault(p => p.Id == id);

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
