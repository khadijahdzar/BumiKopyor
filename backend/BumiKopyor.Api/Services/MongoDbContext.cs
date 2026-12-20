// BumiKopyor/backend/BumiKopyor.Api/Services/MongoDbContext.cs
using BumiKopyor.Api.Models;
using MongoDB.Driver;

namespace BumiKopyor.Api.Services;

public class MongoDbContext
{
    public IMongoDatabase Database { get; }

    public MongoDbContext(IConfiguration configuration)
    {
        var connectionString = configuration["MongoDB:ConnectionString"] ?? "mongodb://localhost:27017";
        var databaseName = configuration["MongoDB:DatabaseName"] ?? "bumikopyor";

        var client = new MongoClient(connectionString);
        Database = client.GetDatabase(databaseName);
    }

    public IMongoCollection<Product> Products => Database.GetCollection<Product>("products");
    public IMongoCollection<EducationArticle> EducationArticles => Database.GetCollection<EducationArticle>("education_articles");
    public IMongoCollection<Partner> Partners => Database.GetCollection<Partner>("partners");
    public IMongoCollection<PaymentOrderRecord> PaymentOrders => Database.GetCollection<PaymentOrderRecord>("payment_orders");
    public IMongoCollection<User> Users => Database.GetCollection<User>("users");
}
