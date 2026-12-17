// backend/BumiKopyor.Api/Controllers/PaymentsController.cs

using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

using BumiKopyor.Api.Controllers;
using BumiKopyor.Api.DTOs;
using BumiKopyor.Api.Services;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BumiKopyor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private static readonly (string Id, string Name, string Desc, long Price)[] ShippingOptions =
    [
        ("cold", "Rantai Dingin Khusus", "Penanganan khusus; jadwal dikonfirmasi dengan mitra.", 20000),
        ("express", "Express Same-Day", "Opsi pengiriman cepat; waktu tiba dikonfirmasi kurir.", 35000),
        ("pickup", "Ambil di Sentra / Pickup", "Pengambilan di sentra setelah jadwal dikonfirmasi.", 0)
    ];

    private const long ServiceFee = 1500;

    private readonly IConfiguration _configuration;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly PaymentOrderStore _orderStore;
    private readonly MongoDbContext _dbContext;

    public PaymentsController(
        IConfiguration configuration,
        IHttpClientFactory httpClientFactory,
        PaymentOrderStore orderStore,
        MongoDbContext dbContext)
    {
        _configuration = configuration;
        _httpClientFactory = httpClientFactory;
        _orderStore = orderStore;
        _dbContext = dbContext;
    }

    [HttpGet("shipping-options")]
    [AllowAnonymous]
    public IActionResult GetShippingOptions()
    {
        return Ok(new
        {
            options = ShippingOptions.Select(option => new
            {
                id = option.Id,
                name = option.Name,
                desc = option.Desc,
                price = option.Price
            }),
            serviceFee = ServiceFee
        });
    }

    // POST: api/payments/create
    // Memvalidasi keranjang dan meminta Snap Token dari Midtrans.
    [HttpPost("create")]
    [AllowAnonymous]
    public async Task<IActionResult> CreatePayment(
        [FromBody] CheckoutPaymentRequest request,
        CancellationToken cancellationToken)
    {
        if (request == null ||
            request.Items == null ||
            request.Items.Count == 0)
        {
            return BadRequest(new
            {
                message = "Keranjang belanja kosong."
            });
        }

        if (request.Address == null ||
            string.IsNullOrWhiteSpace(request.Address.Name) ||
            string.IsNullOrWhiteSpace(request.Address.Phone) ||
            string.IsNullOrWhiteSpace(request.Address.Street) ||
            string.IsNullOrWhiteSpace(request.Address.District) ||
            string.IsNullOrWhiteSpace(request.Address.Regency) ||
            string.IsNullOrWhiteSpace(request.Address.Province) ||
            string.IsNullOrWhiteSpace(request.Address.PostalCode))
        {
            return BadRequest(new
            {
                message = "Informasi alamat pengiriman belum lengkap."
            });
        }

        var serverKey = _configuration["Midtrans:ServerKey"];

        if (string.IsNullOrWhiteSpace(serverKey))
        {
            return StatusCode(503, new
            {
                message = "Midtrans Server Key belum dikonfigurasi di backend."
            });
        }

        string? frontendBaseUrl = _configuration["Frontend:BaseUrl"]?.TrimEnd('/');
        if (string.IsNullOrWhiteSpace(frontendBaseUrl))
        {
            return StatusCode(503, new
            {
                message = "Frontend:BaseUrl belum dikonfigurasi di backend."
            });
        }

        // COD belum dibuat karena belum ada layanan pengiriman/COD
        // yang memverifikasi ketersediaan alamat.
        if (string.Equals(
            request.SelectedPaymentMethod,
            "cod",
            StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new
            {
                message = "COD belum tersedia. Silakan pilih pembayaran online."
            });
        }

        // Tentukan payment channel berdasarkan pilihan frontend.
        string? paymentChannel = GetPaymentChannel(request);

        if (string.IsNullOrWhiteSpace(paymentChannel))
        {
            return BadRequest(new
            {
                message = "Metode pembayaran atau bank yang dipilih tidak valid."
            });
        }

        // Harga ongkir ditentukan oleh backend, bukan dikirim dari frontend.
        long shippingCost = ShippingOptions
            .Where(option => string.Equals(
                option.Id,
                request.ShippingId.Trim(),
                StringComparison.OrdinalIgnoreCase))
            .Select(option => option.Price)
            .DefaultIfEmpty(-1)
            .First();

        if (shippingCost < 0)
        {
            return BadRequest(new
            {
                message = "Pilihan pengiriman tidak valid."
            });
        }

        // Gabungkan item apabila ID produk yang sama dikirim beberapa kali.
        var quantities = new Dictionary<int, int>();

        foreach (var item in request.Items)
        {
            if (item.Id <= 0 ||
                item.Quantity <= 0 ||
                item.Quantity > 100)
            {
                return BadRequest(new
                {
                    message = "ID produk atau jumlah produk tidak valid."
                });
            }

            if (quantities.ContainsKey(item.Id))
            {
                quantities[item.Id] += item.Quantity;
            }
            else
            {
                quantities[item.Id] = item.Quantity;
            }

            if (quantities[item.Id] > 100)
            {
                return BadRequest(new
                {
                    message = "Jumlah produk melebihi batas."
                });
            }
        }

        var itemDetails = new List<object>();
        var orderLines = new List<PaymentOrderLine>();

        long productSubtotal = 0;

        foreach (var item in quantities)
        {
            var product = ProductsController.FindProductForCheckout(
                _dbContext,
                item.Key
            );

            if (product == null)
            {
                return BadRequest(new
                {
                    message = $"Produk dengan ID {item.Key} tidak tersedia."
                });
            }

            if (product.Price <= 0 ||
                product.Price != decimal.Truncate(product.Price))
            {
                return BadRequest(new
                {
                    message = $"Harga produk {product.Name} tidak valid."
                });
            }

            long price = decimal.ToInt64(product.Price);

            long subtotal;

            try
            {
                subtotal = checked(price * item.Value);
                productSubtotal = checked(productSubtotal + subtotal);
            }
            catch (OverflowException)
            {
                return BadRequest(new
                {
                    message = "Total pembayaran terlalu besar."
                });
            }

            string productName = product.Name.Length > 50
                ? product.Name[..50]
                : product.Name;

            itemDetails.Add(new
            {
                id = product.Id.ToString(),
                price,
                quantity = item.Value,
                name = productName
            });
            orderLines.Add(new PaymentOrderLine(
                product.Id,
                product.Name,
                product.Price,
                item.Value,
                product.Unit,
                product.Image
            ));
        }

        long grandTotal;

        try
        {
            grandTotal = checked(
                productSubtotal + shippingCost + ServiceFee
            );
        }
        catch (OverflowException)
        {
            return BadRequest(new
            {
                message = "Total pembayaran terlalu besar."
            });
        }

        if (grandTotal <= 0)
        {
            return BadRequest(new
            {
                message = "Total pembayaran tidak valid."
            });
        }

        // Tambahkan ongkir sebagai item transaksi.
        if (shippingCost > 0)
        {
            itemDetails.Add(new
            {
                id = "SHIPPING",
                price = shippingCost,
                quantity = 1,
                name = "Biaya pengiriman"
            });
        }

        // Tambahkan biaya layanan.
        itemDetails.Add(new
        {
            id = "SERVICE-FEE",
            price = ServiceFee,
            quantity = 1,
            name = "Biaya layanan"
        });

        string orderId = $"BK-{Guid.NewGuid():N}";

        var requestBody = new
        {
            transaction_details = new
            {
                order_id = orderId,
                gross_amount = grandTotal
            },

            item_details = itemDetails,

            customer_details = new
            {
                first_name = request.Address.Name,
                phone = request.Address.Phone,

                shipping_address = new
                {
                    first_name = request.Address.Name,
                    phone = request.Address.Phone,
                    address = request.Address.Street,
                    city = request.Address.Regency,
                    postal_code = request.Address.PostalCode,
                    country_code = "IDN"
                }
            },

            enabled_payments = new[]
            {
                paymentChannel
            },

            credit_card = new
            {
                secure = true
            },

            callbacks = new
            {
                finish = $"{frontendBaseUrl}/pembayaran/hasil?order_id={Uri.EscapeDataString(orderId)}"
            }
        };

        bool isProduction = _configuration.GetValue<bool>(
            "Midtrans:IsProduction"
        );

        string snapUrl = isProduction
            ? "https://app.midtrans.com/snap/v1/transactions"
            : "https://app.sandbox.midtrans.com/snap/v1/transactions";

        try
        {
            var httpClient = _httpClientFactory.CreateClient();

            using var httpRequest = new HttpRequestMessage(
                HttpMethod.Post,
                snapUrl
            );

            httpRequest.Headers.Authorization =
                new AuthenticationHeaderValue(
                    "Basic",
                    CreateBasicAuth(serverKey)
                );

            httpRequest.Headers.Accept.Add(
                new MediaTypeWithQualityHeaderValue("application/json")
            );

            httpRequest.Content = JsonContent.Create(requestBody);

            using var response = await httpClient.SendAsync(
                httpRequest,
                cancellationToken
            );

            string responseBody = await response.Content.ReadAsStringAsync(
                cancellationToken
            );

            using var document = JsonDocument.Parse(responseBody);

            if (!response.IsSuccessStatusCode)
            {
                string message = "Midtrans gagal membuat transaksi.";

                if (document.RootElement.TryGetProperty(
                    "error_messages",
                    out var errors) &&
                    errors.ValueKind == JsonValueKind.Array)
                {
                    message = string.Join(
                        "; ",
                        errors.EnumerateArray()
                            .Select(error => error.GetString())
                            .Where(error => !string.IsNullOrWhiteSpace(error))
                    );
                }

                return StatusCode(502, new
                {
                    message
                });
            }

            string? token = ReadString(
                document.RootElement,
                "token"
            );

            string? redirectUrl = ReadString(
                document.RootElement,
                "redirect_url"
            );

            if (string.IsNullOrWhiteSpace(token))
            {
                return StatusCode(502, new
                {
                    message = "Midtrans tidak mengembalikan Snap Token."
                });
            }

            string? userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            string? userEmail = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value?.ToLowerInvariant();

            // Simpan transaksi ke MongoDB untuk keperluan pengecekan status & riwayat pesanan.
            _orderStore.Add(new PaymentOrderRecord(
                orderId,
                grandTotal,
                "pending",
                DateTimeOffset.UtcNow,
                UserId: userId,
                CustomerEmail: userEmail,
                CustomerName: request.Address.Name,
                ShippingId: request.ShippingId,
                Street: request.Address.Street,
                District: request.Address.District,
                Regency: request.Address.Regency,
                Province: request.Address.Province,
                PostalCode: request.Address.PostalCode,
                Items: orderLines
            ));

            return Ok(new
            {
                orderId,
                token,
                redirectUrl,
                amount = grandTotal,
                status = "pending"
            });
        }
        catch (TaskCanceledException)
        {
            return StatusCode(504, new
            {
                message = "Permintaan ke Midtrans melewati batas waktu."
            });
        }
        catch (HttpRequestException)
        {
            return StatusCode(502, new
            {
                message = "Tidak dapat terhubung ke layanan Midtrans."
            });
        }
        catch (JsonException)
        {
            return StatusCode(502, new
            {
                message = "Respons dari Midtrans tidak dapat dibaca."
            });
        }
    }

    // GET: api/payments/admin
    // Mengambil seluruh riwayat pesanan dari MongoDB untuk admin.
    [HttpGet("admin")]
    [Authorize(Roles = "admin")]
    public ActionResult<object> GetAdminOrders()
    {
        return Ok(_orderStore.GetAll());
    }

    // GET: api/payments/my-orders
    // Mengambil riwayat pesanan pengguna yang sedang login dari MongoDB.
    [HttpGet("my-orders")]
    [Authorize]
    public ActionResult<object> GetMyOrders()
    {
        string? userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        string? email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value?.ToLowerInvariant();

        var orders = _orderStore.GetByUser(userId, email);
        return Ok(orders);
    }

    // GET: api/payments/{orderId}
    // Memeriksa status transaksi langsung melalui Midtrans Status API.
    [HttpGet("{orderId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPaymentStatus(
        string orderId,
        CancellationToken cancellationToken)
    {
        if (!_orderStore.TryGet(orderId, out var order) ||
            order == null)
        {
            return NotFound(new
            {
                message = "Pesanan tidak ditemukan pada sesi backend ini."
            });
        }

        try
        {
            using var document = await FetchTransactionStatusAsync(
                orderId,
                cancellationToken
            );

            string status = MapPaymentStatus(document.RootElement);

            string? paymentType = ReadString(
                document.RootElement,
                "payment_type"
            );

            string? transactionTime = ReadString(
                document.RootElement,
                "transaction_time"
            );

            _orderStore.Update(
                orderId,
                status,
                paymentType,
                transactionTime
            );

            return Ok(new
            {
                orderId = order.OrderId,
                amount = order.Amount,
                status,
                paymentType,
                transactionTime
            });
        }
        catch (TaskCanceledException)
        {
            return StatusCode(504, new
            {
                message = "Pemeriksaan status pembayaran melewati batas waktu."
            });
        }
        catch (HttpRequestException)
        {
            return StatusCode(502, new
            {
                message = "Gagal memeriksa status transaksi dari Midtrans."
            });
        }
        catch (JsonException)
        {
            return StatusCode(502, new
            {
                message = "Respons status transaksi tidak valid."
            });
        }
    }

    // POST: api/payments/notification
    // Menerima notifikasi pembayaran dari Midtrans.
    [HttpPost("notification")]
    [AllowAnonymous]
    public async Task<IActionResult> HandleNotification(
        [FromBody] JsonElement notification,
        CancellationToken cancellationToken)
    {
        if (notification.ValueKind != JsonValueKind.Object)
        {
            return BadRequest();
        }

        string? orderId = ReadString(notification, "order_id");
        string? statusCode = ReadString(notification, "status_code");
        string? grossAmount = ReadString(notification, "gross_amount");
        string? signatureKey = ReadString(notification, "signature_key");

        if (string.IsNullOrWhiteSpace(orderId) ||
            string.IsNullOrWhiteSpace(statusCode) ||
            string.IsNullOrWhiteSpace(grossAmount) ||
            string.IsNullOrWhiteSpace(signatureKey))
        {
            return BadRequest();
        }

        var signatureSecretKey = _configuration[
            "Midtrans:SignatureSecretKey"
        ];

        if (string.IsNullOrWhiteSpace(signatureSecretKey))
        {
            return StatusCode(503, new
            {
                message = "Signature Secret Key belum dikonfigurasi."
            });
        }

        // Verifikasi signature menggunakan SHA512.
        string signaturePayload =
            $"{orderId}{statusCode}{grossAmount}{signatureSecretKey}";

        byte[] expectedHash = SHA512.HashData(
            Encoding.UTF8.GetBytes(signaturePayload)
        );

        string expectedSignature = Convert.ToHexString(
            expectedHash
        ).ToLowerInvariant();

        byte[] expectedBytes = Encoding.UTF8.GetBytes(
            expectedSignature
        );

        byte[] actualBytes = Encoding.UTF8.GetBytes(
            signatureKey.ToLowerInvariant()
        );

        if (expectedBytes.Length != actualBytes.Length ||
            !CryptographicOperations.FixedTimeEquals(
                expectedBytes,
                actualBytes
            ))
        {
            return Unauthorized(new
            {
                message = "Signature notifikasi tidak valid."
            });
        }

        // Jika pesanan tidak ada di memori, jangan membuat pesanan baru
        // hanya berdasarkan isi notifikasi.
        if (!_orderStore.TryGet(orderId, out var order) ||
            order == null)
        {
            return Ok();
        }

        try
        {
            // Ambil status terbaru dari Midtrans sebagai verifikasi tambahan.
            using var document = await FetchTransactionStatusAsync(
                orderId,
                cancellationToken
            );

            string status = MapPaymentStatus(document.RootElement);

            string? paymentType = ReadString(
                document.RootElement,
                "payment_type"
            );

            string? transactionTime = ReadString(
                document.RootElement,
                "transaction_time"
            );

            _orderStore.Update(
                orderId,
                status,
                paymentType,
                transactionTime
            );

            return Ok(new
            {
                message = "Notifikasi pembayaran berhasil diproses."
            });
        }
        catch
        {
            // Respons 500 membuat Midtrans dapat mencoba mengirim ulang.
            return StatusCode(500);
        }
    }

    // Memetakan metode pembayaran frontend menjadi channel Midtrans.
    private static string? GetPaymentChannel(
        CheckoutPaymentRequest request)
    {
        string selectedPaymentMethod =
            request.SelectedPaymentMethod.Trim().ToLowerInvariant();

        if (selectedPaymentMethod == "va")
        {
            return request.SelectedBank.Trim().ToLowerInvariant() switch
            {
                "bca" => "bca_va",
                "mandiri" => "echannel",
                "bni" => "bni_va",
                "bri" => "bri_va",
                _ => null
            };
        }

        if (selectedPaymentMethod == "qris")
        {
            return "other_qris";
        }

        if (selectedPaymentMethod == "ewallet")
        {
            return request.SelectedEWallet.Trim().ToLowerInvariant() switch
            {
                "gopay" => "gopay",
                "shopeepay" => "shopeepay",
                _ => null
            };
        }

        if (selectedPaymentMethod == "card")
        {
            return "credit_card";
        }

        return null;
    }

    private async Task<JsonDocument> FetchTransactionStatusAsync(
        string orderId,
        CancellationToken cancellationToken)
    {
        var serverKey = _configuration["Midtrans:ServerKey"];

        if (string.IsNullOrWhiteSpace(serverKey))
        {
            throw new InvalidOperationException(
                "Midtrans Server Key belum dikonfigurasi."
            );
        }

        bool isProduction = _configuration.GetValue<bool>(
            "Midtrans:IsProduction"
        );

        string apiBaseUrl = isProduction
            ? "https://api.midtrans.com"
            : "https://api.sandbox.midtrans.com";

        string statusUrl =
            $"{apiBaseUrl}/v2/{Uri.EscapeDataString(orderId)}/status";

        var httpClient = _httpClientFactory.CreateClient();

        using var httpRequest = new HttpRequestMessage(
            HttpMethod.Get,
            statusUrl
        );

        httpRequest.Headers.Authorization =
            new AuthenticationHeaderValue(
                "Basic",
                CreateBasicAuth(serverKey)
            );

        using var response = await httpClient.SendAsync(
            httpRequest,
            cancellationToken
        );

        string responseBody = await response.Content.ReadAsStringAsync(
            cancellationToken
        );

        if (!response.IsSuccessStatusCode)
        {
            throw new HttpRequestException(
                "Midtrans Status API mengembalikan respons gagal."
            );
        }

        return JsonDocument.Parse(responseBody);
    }

    private static string MapPaymentStatus(JsonElement transaction)
    {
        string? transactionStatus = ReadString(
            transaction,
            "transaction_status"
        );

        string? fraudStatus = ReadString(
            transaction,
            "fraud_status"
        );

        string? statusCode = ReadString(
            transaction,
            "status_code"
        );

        if ((transactionStatus == "settlement" ||
             transactionStatus == "capture") &&
            statusCode == "200" &&
            string.Equals(
                fraudStatus,
                "accept",
                StringComparison.OrdinalIgnoreCase))
        {
            return "paid";
        }

        return transactionStatus?.ToLowerInvariant() switch
        {
            "pending" => "pending",
            "expire" => "expired",
            "cancel" => "failed",
            "deny" => "failed",
            "failure" => "failed",
            _ => "pending"
        };
    }

    private static string? ReadString(
        JsonElement element,
        string propertyName)
    {
        if (element.TryGetProperty(
            propertyName,
            out var property) &&
            property.ValueKind == JsonValueKind.String)
        {
            return property.GetString();
        }

        return null;
    }

    private static string CreateBasicAuth(string serverKey)
    {
        return Convert.ToBase64String(
            Encoding.UTF8.GetBytes($"{serverKey}:")
        );
    }
}
