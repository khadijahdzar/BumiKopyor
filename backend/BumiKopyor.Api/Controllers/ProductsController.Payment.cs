// backend/BumiKopyor.Api/Controllers/ProductsController.Payment.cs
using BumiKopyor.Api.Models;

namespace BumiKopyor.Api.Controllers;

public partial class ProductsController
{
    public static Product? FindProductForCheckout(int id)
    {
        lock (productsLock)
        {
            Product? existingProduct = products.FirstOrDefault(
                p => p.Id == id
            );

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

            return CloneProduct(existingProduct);
        }
    }
}
