using MongoDB.Bson.Serialization.Attributes;
using MongoDB.Driver;

namespace BumiKopyor.Api.Services;

[BsonIgnoreExtraElements]
public sealed record PaymentOrderRecord(
    string OrderId,
    decimal Amount,
    string Status,
    DateTimeOffset CreatedAt,
    string? PaymentType = null,
    string? TransactionTime = null,
    string? UserId = null,
    string? CustomerEmail = null,
    string? CustomerName = null,
    string? ShippingId = null,
    string? Street = null,
    string? District = null,
    string? Regency = null,
    string? Province = null,
    string? PostalCode = null,
    List<PaymentOrderLine>? Items = null
);

public sealed record PaymentOrderLine(
    int ProductId,
    string Name,
    decimal UnitPrice,
    int Quantity,
    string Unit,
    string Image
);

public class PaymentOrderStore
{
    private readonly IMongoCollection<PaymentOrderRecord> _orders;

    public PaymentOrderStore(MongoDbContext dbContext)
    {
        _orders = dbContext.PaymentOrders;
        var indexKeys = Builders<PaymentOrderRecord>.IndexKeys.Ascending(o => o.OrderId);
        _orders.Indexes.CreateOne(new CreateIndexModel<PaymentOrderRecord>(indexKeys, new CreateIndexOptions { Unique = true }));
    }

    public void Add(PaymentOrderRecord order)
    {
        var filter = Builders<PaymentOrderRecord>.Filter.Eq(o => o.OrderId, order.OrderId);
        _orders.ReplaceOne(filter, order, new ReplaceOptions { IsUpsert = true });
    }

    public bool TryGet(
        string orderId,
        out PaymentOrderRecord? order)
    {
        order = _orders.Find(o => o.OrderId == orderId).FirstOrDefault();
        return order is not null;
    }

    public List<PaymentOrderRecord> GetAll()
    {
        return _orders
            .Find(FilterDefinition<PaymentOrderRecord>.Empty)
            .SortByDescending(o => o.CreatedAt)
            .ToList();
    }

    public List<PaymentOrderRecord> GetByUser(string? userId, string? email)
    {
        var filters = new List<FilterDefinition<PaymentOrderRecord>>();
        if (!string.IsNullOrWhiteSpace(userId))
        {
            filters.Add(Builders<PaymentOrderRecord>.Filter.Eq(o => o.UserId, userId));
        }
        if (!string.IsNullOrWhiteSpace(email))
        {
            filters.Add(Builders<PaymentOrderRecord>.Filter.Eq(o => o.CustomerEmail, email));
        }
        if (filters.Count == 0)
        {
            return [];
        }

        return _orders
            .Find(Builders<PaymentOrderRecord>.Filter.Or(filters))
            .SortByDescending(o => o.CreatedAt)
            .ToList();
    }

    public bool Update(
        string orderId,
        string status,
        string? paymentType,
        string? transactionTime)
    {
        var filter = Builders<PaymentOrderRecord>.Filter.Eq(o => o.OrderId, orderId);
        var current = _orders.Find(filter).FirstOrDefault();
        if (current is null)
        {
            return false;
        }

        var updated = current with
        {
            Status = status,
            PaymentType = paymentType ?? current.PaymentType,
            TransactionTime = transactionTime ?? current.TransactionTime
        };

        var result = _orders.ReplaceOne(filter, updated);
        return result.MatchedCount > 0;
    }
}
