
using System.Collections.Concurrent;

namespace BumiKopyor.Api.Services;

public sealed record PaymentOrderRecord(
    string OrderId,
    decimal Amount,
    string Status,
    DateTimeOffset CreatedAt,
    string? PaymentType = null,
    string? TransactionTime = null
);

public class PaymentOrderStore
{
    private readonly ConcurrentDictionary<string, PaymentOrderRecord> _orders = new();

    public void Add(PaymentOrderRecord order)
    {
        _orders[order.OrderId] = order;
    }

    public bool TryGet(
        string orderId,
        out PaymentOrderRecord? order)
    {
        return _orders.TryGetValue(orderId, out order);
    }

    public bool Update(
        string orderId,
        string status,
        string? paymentType,
        string? transactionTime)
    {
        while (_orders.TryGetValue(orderId, out var current))
        {
            var updated = current with
            {
                Status = status,
                PaymentType = paymentType ?? current.PaymentType,
                TransactionTime = transactionTime ?? current.TransactionTime
            };

            if (_orders.TryUpdate(orderId, updated, current))
            {
                return true;
            }
        }

        return false;
    }
}
