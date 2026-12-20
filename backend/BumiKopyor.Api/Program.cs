// backend/BumiKopyor.Api/Program.cs
using System.Security.Claims;
using System.Text;

using BumiKopyor.Api.Controllers;
using BumiKopyor.Api.Services;

using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// Ambil konfigurasi JWT.
var jwtKey = builder.Configuration["Jwt:Key"];
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

// Validasi konfigurasi JWT sebelum aplikasi dijalankan.
if (string.IsNullOrWhiteSpace(jwtKey) ||
    Encoding.UTF8.GetByteCount(jwtKey) < 32)
{
    throw new InvalidOperationException(
        "Jwt:Key belum tersedia atau panjangnya kurang dari 32 byte."
    );
}

if (string.IsNullOrWhiteSpace(jwtIssuer) ||
    string.IsNullOrWhiteSpace(jwtAudience))
{
    throw new InvalidOperationException(
        "Konfigurasi Jwt:Issuer atau Jwt:Audience belum tersedia."
    );
}

// Services
builder.Services.AddControllersWithViews();

// HTTP Client untuk komunikasi dengan Midtrans.
builder.Services.AddHttpClient();

// Koneksi MongoDB (database: bumikopyor).
builder.Services.AddSingleton<MongoDbContext>();

// Penyimpanan pesanan menggunakan MongoDB.
builder.Services.AddSingleton<PaymentOrderStore>();

// Perlindungan CSRF.
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";

    options.Cookie.Name = "BumiKopyor.AntiForgery";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
        ? CookieSecurePolicy.None
        : CookieSecurePolicy.Always;
});

// CORS untuk frontend React.
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",
                "https://bumikopyor-gotowin.pages.dev",
                "https://bumikopyor.pages.dev"
            )
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// Konfigurasi autentikasi JWT.
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters =
            new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = jwtIssuer,

                ValidateAudience = true,
                ValidAudience = jwtAudience,

                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(
                    Encoding.UTF8.GetBytes(jwtKey)
                ),

                ValidateLifetime = true,

                ClockSkew = TimeSpan.FromSeconds(30),

                NameClaimType = ClaimTypes.Name,
                RoleClaimType = ClaimTypes.Role
            };

        // Membaca JWT dari HttpOnly Cookie.
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var adminToken = context.Request.Cookies[
                    AuthController.AccessTokenCookieName
                ];

                var userToken = context.Request.Cookies[
                    AuthController.UserAccessTokenCookieName
                ];

                // Login admin dan Google Login saling menggantikan sesi.
                context.Token = !string.IsNullOrWhiteSpace(adminToken)
                    ? adminToken
                    : userToken;

                return Task.CompletedTask;
            }
        };
    });

// Mengaktifkan authorization.
builder.Services.AddAuthorization();

// OpenAPI
builder.Services.AddOpenApi();

var app = builder.Build();

/* using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<MongoDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>()
        .CreateLogger("DatabaseSeeder");
    await DatabaseSeeder.SeedEmptyCollectionsAsync(dbContext, logger);
} */

// HTTP pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("Frontend");

// Authentication harus dijalankan sebelum Authorization.
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
