// backend/BumiKopyor.Api/Controllers/AuthController.cs
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

using BumiKopyor.Api.DTOs;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;

namespace BumiKopyor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    public const string AccessTokenCookieName = "bumikopyor_admin_session";

    private static readonly TimeSpan TokenLifetime =
        TimeSpan.FromMinutes(30);

    private readonly IConfiguration _configuration;
    private readonly IWebHostEnvironment _environment;

    public AuthController(
        IConfiguration configuration,
        IWebHostEnvironment environment)
    {
        _configuration = configuration;
        _environment = environment;
    }

    // POST: api/auth/login
    // Memeriksa email dan password administrator.
    [HttpPost("login")]
    [AllowAnonymous]
    public IActionResult Login([FromBody] AdminLoginRequest request)
    {
        var configuredEmail = _configuration["AdminAuth:Email"];
        var configuredPassword = _configuration["AdminAuth:Password"];

        // Pastikan konfigurasi akun admin sudah tersedia.
        if (string.IsNullOrWhiteSpace(configuredEmail) ||
            string.IsNullOrEmpty(configuredPassword))
        {
            return StatusCode(503, new
            {
                message = "Konfigurasi akun administrator belum tersedia."
            });
        }

        // Periksa email.
        bool emailMatches = string.Equals(
            request.Email.Trim(),
            configuredEmail.Trim(),
            StringComparison.OrdinalIgnoreCase
        );

        // Periksa password dengan perbandingan waktu konstan.
        byte[] submittedPasswordBytes = Encoding.UTF8.GetBytes(
            request.Password
        );

        byte[] configuredPasswordBytes = Encoding.UTF8.GetBytes(
            configuredPassword
        );

        bool passwordMatches =
            submittedPasswordBytes.Length == configuredPasswordBytes.Length &&
            CryptographicOperations.FixedTimeEquals(
                submittedPasswordBytes,
                configuredPasswordBytes
            );

        if (!emailMatches || !passwordMatches)
        {
            return Unauthorized(new
            {
                message = "Email atau password administrator salah."
            });
        }

        // Ambil konfigurasi JWT.
        var jwtKey = _configuration["Jwt:Key"];
        var jwtIssuer = _configuration["Jwt:Issuer"];
        var jwtAudience = _configuration["Jwt:Audience"];

        if (string.IsNullOrWhiteSpace(jwtKey) ||
            string.IsNullOrWhiteSpace(jwtIssuer) ||
            string.IsNullOrWhiteSpace(jwtAudience))
        {
            return StatusCode(503, new
            {
                message = "Konfigurasi autentikasi belum lengkap."
            });
        }

        // Buat identitas administrator di dalam token.
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, configuredEmail),
            new Claim(ClaimTypes.Name, configuredEmail),
            new Claim(ClaimTypes.Role, "admin")
        };

        var signingKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(jwtKey)
        );

        var signingCredentials = new SigningCredentials(
            signingKey,
            SecurityAlgorithms.HmacSha256
        );

        var expiresAt = DateTimeOffset.UtcNow.Add(TokenLifetime);

        var token = new JwtSecurityToken(
            issuer: jwtIssuer,
            audience: jwtAudience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: expiresAt.UtcDateTime,
            signingCredentials: signingCredentials
        );

        string accessToken = new JwtSecurityTokenHandler()
            .WriteToken(token);

        // Simpan JWT dalam HttpOnly Cookie.
        Response.Cookies.Append(
            AccessTokenCookieName,
            accessToken,
            CreateCookieOptions(expiresAt)
        );

        // Kirim identitas admin ke frontend.
        // Token tidak dikirim melalui JSON.
        return Ok(new
        {
            user = new
            {
                email = configuredEmail,
                role = "admin"
            },
            message = "Login administrator berhasil."
        });
    }

    // GET: api/auth/me
    // Memeriksa apakah sesi administrator masih valid.
    [HttpGet("me")]
    [Authorize(Roles = "admin")]
    public IActionResult GetCurrentUser()
    {
        string? email = User.FindFirst(ClaimTypes.Name)?.Value;

        return Ok(new
        {
            user = new
            {
                email,
                role = "admin"
            }
        });
    }

    // POST: api/auth/logout
    // Menghapus cookie autentikasi dari browser.
    [HttpPost("logout")]
    [AllowAnonymous]
    public IActionResult Logout()
    {
        Response.Cookies.Delete(
            AccessTokenCookieName,
            new CookieOptions
            {
                HttpOnly = true,
                Secure = !_environment.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Path = "/"
            }
        );

        return Ok(new
        {
            message = "Logout berhasil."
        });
    }

    // Pengaturan cookie autentikasi.
    private CookieOptions CreateCookieOptions(
        DateTimeOffset expiresAt)
    {
        return new CookieOptions
        {
            HttpOnly = true,
            Secure = !_environment.IsDevelopment(),
            SameSite = SameSiteMode.Lax,
            Path = "/",
            Expires = expiresAt,
            MaxAge = TokenLifetime,
            IsEssential = true
        };
    }
}