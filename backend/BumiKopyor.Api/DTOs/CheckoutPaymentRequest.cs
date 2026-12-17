// backend/BumiKopyor.Api/DTOs/CheckoutPaymentRequest.cs
namespace BumiKopyor.Api.DTOs;

public class CheckoutPaymentRequest
{
    public List<CheckoutItemRequest> Items { get; set; } = [];

    public string SelectedPaymentMethod { get; set; } = string.Empty;

    public string SelectedBank { get; set; } = string.Empty;

    public string SelectedEWallet { get; set; } = string.Empty;

    public string ShippingId { get; set; } = string.Empty;

    public CheckoutAddressRequest Address { get; set; } = new();
}

public class CheckoutItemRequest
{
    public int Id { get; set; }

    public int Quantity { get; set; }
}

public class CheckoutAddressRequest
{
    public string Name { get; set; } = string.Empty;

    public string Phone { get; set; } = string.Empty;

    public string Street { get; set; } = string.Empty;

    public string District { get; set; } = string.Empty;

    public string Regency { get; set; } = string.Empty;

    public string Province { get; set; } = string.Empty;

    public string PostalCode { get; set; } = string.Empty;

    public string Note { get; set; } = string.Empty;
}
