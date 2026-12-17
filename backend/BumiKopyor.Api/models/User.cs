using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace BumiKopyor.Api.Models;

[BsonIgnoreExtraElements]
public class UserAddress
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string Label { get; set; } = string.Empty;
    public string Recipient { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Street { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Province { get; set; } = string.Empty;
    public string Regency { get; set; } = string.Empty;
    public string District { get; set; } = string.Empty;
    public string Village { get; set; } = string.Empty;
    public string PostalCode { get; set; } = string.Empty;
    public string Note { get; set; } = string.Empty;
    public bool IsDefault { get; set; }
}

[BsonIgnoreExtraElements]
public class User
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "user";
    public string Phone { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Birthday { get; set; } = string.Empty;
    public string Gender { get; set; } = string.Empty;
    public string Bio { get; set; } = string.Empty;
    public string AvatarUrl { get; set; } = string.Empty;
    public List<UserAddress> Addresses { get; set; } = [];
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
