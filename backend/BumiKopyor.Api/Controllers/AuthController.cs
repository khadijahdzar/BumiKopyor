// backend/BumiKopyor.Api/Controllers/AuthController.cs

using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Net.Http;

using BumiKopyor.Api.DTOs;
using BumiKopyor.Api.Models;
using BumiKopyor.Api.Services;
using Google.Apis.Auth;

using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using MongoDB.Driver;

namespace BumiKopyor.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    public const string AccessTokenCookieName =
        "bumikopyor_admin_session";

    public const string UserAccessTokenCookieName =
        "bumikopyor_user_session";

    private static readonly TimeSpan TokenLifetime =
        TimeSpan.FromMinutes(30);

    private readonly IConfiguration _configuration;
    private readonly IWebHostEnvironment _environment;
    private readonly IMongoCollection<User> _users;
    private readonly PasswordHasher<User> _passwordHasher = new();

    public AuthController(
        IConfiguration configuration,
        IWebHostEnvironment environment,
        MongoDbContext dbContext)
    {
        _configuration = configuration;
        _environment = environment;
        _users = dbContext.Users;

        var emailIndex = Builders<User>.IndexKeys.Ascending(u => u.Email);
        _users.Indexes.CreateOne(new CreateIndexModel<User>(emailIndex, new CreateIndexOptions { Unique = true }));
    }

    // GET: api/auth/csrf
    // Menghasilkan token perlindungan CSRF untuk Google Login.
    [HttpGet("csrf")]
    [AllowAnonymous]
    public IActionResult GetCsrfToken(
        [FromServices] IAntiforgery antiforgery)
    {
        var tokens = antiforgery.GetAndStoreTokens(HttpContext);

        return Ok(new
        {
            token = tokens.RequestToken
        });
    }

    // POST: api/auth/login
    // Login administrator menggunakan email dan password.
    [HttpPost("login")]
    [AllowAnonymous]
    public IActionResult Login([FromBody] AdminLoginRequest request)
    {
        var configuredEmail = _configuration["AdminAuth:Email"];
        var configuredPassword = _configuration["AdminAuth:Password"];

        if (string.IsNullOrWhiteSpace(configuredEmail) ||
            string.IsNullOrEmpty(configuredPassword))
        {
            return StatusCode(503, new
            {
                message = "Konfigurasi akun administrator belum tersedia."
            });
        }

        bool emailMatches = string.Equals(
            request.Email.Trim(),
            configuredEmail.Trim(),
            StringComparison.OrdinalIgnoreCase
        );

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

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, configuredEmail),
            new Claim(ClaimTypes.Name, configuredEmail),
            new Claim(ClaimTypes.Email, configuredEmail),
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

        // Hapus sesi pengguna biasa jika sedang ada.
        Response.Cookies.Delete(
            UserAccessTokenCookieName,
            CreateCookieDeletionOptions()
        );

        // Simpan JWT administrator dalam HttpOnly Cookie.
        Response.Cookies.Append(
            AccessTokenCookieName,
            accessToken,
            CreateCookieOptions(expiresAt)
        );

        return Ok(new
        {
            user = new
            {
                id = configuredEmail,
                name = configuredEmail,
                email = configuredEmail,
                role = "admin"
            },
            message = "Login administrator berhasil."
        });
    }

    // POST: api/auth/google
    // Memvalidasi Google ID Token dan membuat sesi pengguna.
    [HttpPost("google")]
    [AllowAnonymous]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> GoogleLogin(
        [FromBody] GoogleLoginRequest request)
    {
        var googleClientId = _configuration["Google:ClientId"];

        if (string.IsNullOrWhiteSpace(googleClientId) ||
            googleClientId == "ISI_GOOGLE_CLIENT_ID_DI_SINI")
        {
            return StatusCode(503, new
            {
                message = "Google Client ID belum dikonfigurasi dengan benar."
            });
        }

        if (string.IsNullOrWhiteSpace(request.Credential))
        {
            return BadRequest(new
            {
                message = "Google ID Token tidak boleh kosong."
            });
        }

        GoogleJsonWebSignature.Payload googlePayload;

        try
        {
            // Validasi signature, masa berlaku, issuer,
            // dan audience Google ID Token.
            googlePayload = await GoogleJsonWebSignature.ValidateAsync(
                request.Credential,
                new GoogleJsonWebSignature.ValidationSettings
                {
                    Audience = new[] { googleClientId }
                }
            );
        }
        catch (InvalidJwtException)
        {
            return Unauthorized(new
            {
                message = "Token Google tidak valid atau sudah kedaluwarsa."
            });
        }
        catch (HttpRequestException)
        {
            return StatusCode(503, new
            {
                message = "Layanan verifikasi Google sedang tidak tersedia."
            });
        }
        catch (TaskCanceledException)
        {
            return StatusCode(503, new
            {
                message = "Verifikasi Google mengalami batas waktu."
            });
        }

        if (string.IsNullOrWhiteSpace(googlePayload.Subject) ||
            string.IsNullOrWhiteSpace(googlePayload.Email))
        {
            return Unauthorized(new
            {
                message = "Informasi akun Google tidak lengkap."
            });
        }

        if (!googlePayload.EmailVerified)
        {
            return Unauthorized(new
            {
                message = "Email Google belum terverifikasi."
            });
        }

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

        string displayName = string.IsNullOrWhiteSpace(googlePayload.Name)
            ? googlePayload.Email
            : googlePayload.Name;

        var adminEmails = (_configuration["Google:AdminEmails"] ?? string.Empty)
            .Split(
                ',',
                StringSplitOptions.RemoveEmptyEntries |
                StringSplitOptions.TrimEntries
            );
        bool isAdmin = adminEmails.Contains(
            googlePayload.Email,
            StringComparer.OrdinalIgnoreCase
        );
        string role = isAdmin ? "admin" : "user";
        string normalizedEmail = googlePayload.Email.Trim().ToLowerInvariant();
        var userFilter = Builders<User>.Filter.Eq(user => user.Email, normalizedEmail);
        var userUpdate = Builders<User>.Update
            .SetOnInsert(user => user.Name, displayName)
            .SetOnInsert(user => user.Email, normalizedEmail)
            .SetOnInsert(user => user.Role, role)
            .SetOnInsert(user => user.AvatarUrl, googlePayload.Picture ?? string.Empty)
            .SetOnInsert(user => user.CreatedAt, DateTime.UtcNow);
        var userRecord = _users.FindOneAndUpdate(
            userFilter,
            userUpdate,
            new FindOneAndUpdateOptions<User>
            {
                IsUpsert = true,
                ReturnDocument = ReturnDocument.After
            }
        );
        if (string.IsNullOrWhiteSpace(userRecord.Name) ||
            (string.IsNullOrWhiteSpace(userRecord.AvatarUrl) &&
             !string.IsNullOrWhiteSpace(googlePayload.Picture)))
        {
            var profileUpdate = Builders<User>.Update
                .Set(
                    user => user.Name,
                    string.IsNullOrWhiteSpace(userRecord.Name)
                        ? displayName
                        : userRecord.Name
                );
            if (string.IsNullOrWhiteSpace(userRecord.AvatarUrl))
            {
                profileUpdate = profileUpdate.Set(
                    user => user.AvatarUrl,
                    googlePayload.Picture ?? string.Empty
                );
            }

            _users.UpdateOne(userFilter, profileUpdate);
            if (string.IsNullOrWhiteSpace(userRecord.Name))
            {
                userRecord.Name = displayName;
            }
            if (string.IsNullOrWhiteSpace(userRecord.AvatarUrl))
            {
                userRecord.AvatarUrl = googlePayload.Picture ?? string.Empty;
            }
        }

        var claims = new List<Claim>
        {
            new Claim(
                ClaimTypes.NameIdentifier,
                googlePayload.Subject
            ),

            new Claim(
                ClaimTypes.Name,
                displayName
            ),

            new Claim(
                ClaimTypes.Email,
                googlePayload.Email
            ),

            new Claim(
                ClaimTypes.Role,
                role
            )
        };

        if (!string.IsNullOrWhiteSpace(googlePayload.Picture))
        {
            claims.Add(
                new Claim("picture", googlePayload.Picture)
            );
        }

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

        string cookieName = isAdmin
            ? AccessTokenCookieName
            : UserAccessTokenCookieName;
        string otherCookieName = isAdmin
            ? UserAccessTokenCookieName
            : AccessTokenCookieName;

        Response.Cookies.Delete(
            otherCookieName,
            CreateCookieDeletionOptions()
        );
        Response.Cookies.Append(
            cookieName,
            accessToken,
            CreateCookieOptions(expiresAt)
        );

        return Ok(new
        {
            user = new
            {
                id = userRecord.Id,
                name = userRecord.Name,
                email = userRecord.Email,
                picture = userRecord.AvatarUrl,
                role
            },

            message = "Login Google berhasil."
        });
    }

    // POST: api/auth/register
    // Mendaftarkan akun pengguna baru dan menyimpannya ke MongoDB.
    [HttpPost("register")]
    [AllowAnonymous]
    public ActionResult<object> Register([FromBody] UserRegisterRequest request)
    {
        string email = request.Email.Trim().ToLowerInvariant();
        string name = request.Name.Trim();

        var existingUser = _users.Find(u => u.Email == email).FirstOrDefault();
        if (existingUser != null)
        {
            return Conflict(new
            {
                message = "Email sudah terdaftar."
            });
        }

        var user = new User
        {
            Name = name,
            Email = email,
            Phone = request.Phone?.Trim() ?? string.Empty,
            Role = "user",
            CreatedAt = DateTime.UtcNow
        };
        user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

        _users.InsertOne(user);

        IssueUserSessionCookie(user);

        return Ok(new
        {
            user = new
            {
                id = user.Id,
                name = user.Name,
                email = user.Email,
                phone = user.Phone,
                role = user.Role
            },
            message = "Pendaftaran berhasil."
        });
    }

    // POST: api/auth/login-user
    // Login pengguna biasa menggunakan email dan password dari MongoDB.
    [HttpPost("login-user")]
    [AllowAnonymous]
    public ActionResult<object> LoginUser([FromBody] UserLoginRequest request)
    {
        string email = request.Email.Trim().ToLowerInvariant();
        var user = _users.Find(u => u.Email == email).FirstOrDefault();

        if (user == null ||
            _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password) == PasswordVerificationResult.Failed)
        {
            return Unauthorized(new
            {
                message = "Email atau password salah."
            });
        }

        IssueUserSessionCookie(user);

        return Ok(new
        {
            user = new
            {
                id = user.Id,
                name = user.Name,
                email = user.Email,
                role = user.Role
            },
            message = "Login berhasil."
        });
    }

    private void IssueUserSessionCookie(User user)
    {
        string jwtKey = _configuration["Jwt:Key"]!;
        string jwtIssuer = _configuration["Jwt:Issuer"]!;
        string jwtAudience = _configuration["Jwt:Audience"]!;

        var expiresAt = DateTimeOffset.UtcNow.Add(TokenLifetime);
        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ClaimTypes.Name, user.Name),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role)
        };

        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var signingCredentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: jwtIssuer,
            audience: jwtAudience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: expiresAt.UtcDateTime,
            signingCredentials: signingCredentials
        );

        string accessToken = new JwtSecurityTokenHandler().WriteToken(token);

        Response.Cookies.Delete(AccessTokenCookieName, CreateCookieDeletionOptions());
        Response.Cookies.Append(UserAccessTokenCookieName, accessToken, CreateCookieOptions(expiresAt));
    }

    // GET: api/auth/profile
    // Mengambil profil lengkap pengguna (informasi pribadi & alamat pengiriman) dari MongoDB.
    [HttpGet("profile")]
    [Authorize]
    public ActionResult<object> GetProfile()
    {
        string? email = User.FindFirst(ClaimTypes.Email)?.Value;
        string? userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        var user = !string.IsNullOrWhiteSpace(email)
            ? _users.Find(u => u.Email == email.ToLowerInvariant()).FirstOrDefault()
            : null;

        if (user == null)
        {
            return Ok(new
            {
                id = userId ?? string.Empty,
                name = User.Identity?.Name ?? string.Empty,
                email = email ?? string.Empty,
                phone = string.Empty,
                city = string.Empty,
                birthday = string.Empty,
                gender = string.Empty,
                bio = string.Empty,
                avatarUrl = string.Empty,
                addresses = new List<UserAddress>()
            });
        }

        return Ok(new
        {
            id = user.Id,
            name = user.Name,
            email = user.Email,
            phone = user.Phone,
            city = user.City,
            birthday = user.Birthday,
            gender = user.Gender,
            bio = user.Bio,
            avatarUrl = user.AvatarUrl,
            addresses = user.Addresses
        });
    }

    // PUT: api/auth/profile
    // Menyimpan perubahan profil pribadi dan alamat pengiriman ke MongoDB.
    [HttpPut("profile")]
    [Authorize]
    public ActionResult<object> UpdateProfile([FromBody] UserProfileUpdateRequest request)
    {
        string? email = User.FindFirst(ClaimTypes.Email)?.Value?.ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email))
        {
            return Unauthorized(new { message = "Sesi pengguna tidak valid." });
        }

        var filter = Builders<User>.Filter.Eq(u => u.Email, email);
        var user = _users.Find(filter).FirstOrDefault();

        if (user == null)
        {
            user = new User
            {
                Email = email,
                Name = string.IsNullOrWhiteSpace(request.Name) ? (User.Identity?.Name ?? email) : request.Name.Trim(),
                Role = "user",
                CreatedAt = DateTime.UtcNow
            };
            _users.InsertOne(user);
        }

        if (!string.IsNullOrWhiteSpace(request.Name))
        {
            user.Name = request.Name.Trim();
        }
        user.Phone = request.Phone?.Trim() ?? string.Empty;
        user.City = request.City?.Trim() ?? string.Empty;
        user.Birthday = request.Birthday?.Trim() ?? string.Empty;
        user.Gender = request.Gender?.Trim() ?? string.Empty;
        user.Bio = request.Bio?.Trim() ?? string.Empty;
        user.AvatarUrl = request.AvatarUrl ?? string.Empty;
        if (request.Addresses != null)
        {
            user.Addresses = request.Addresses;
        }

        _users.ReplaceOne(filter, user);

        return Ok(new
        {
            id = user.Id,
            name = user.Name,
            email = user.Email,
            phone = user.Phone,
            city = user.City,
            birthday = user.Birthday,
            gender = user.Gender,
            bio = user.Bio,
            avatarUrl = user.AvatarUrl,
            addresses = user.Addresses,
            message = "Profil berhasil disimpan ke database."
        });
    }

    // PUT: api/auth/password
    // Mengubah kata sandi akun pengguna di MongoDB.
    [HttpPut("password")]
    [Authorize]
    public ActionResult<object> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 6)
        {
            return BadRequest(new { message = "Kata sandi baru minimal 6 karakter." });
        }

        string? email = User.FindFirst(ClaimTypes.Email)?.Value?.ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email))
        {
            return Unauthorized(new { message = "Sesi pengguna tidak valid." });
        }

        var filter = Builders<User>.Filter.Eq(u => u.Email, email);
        var user = _users.Find(filter).FirstOrDefault();
        if (user == null)
        {
            return NotFound(new { message = "Akun pengguna tidak ditemukan." });
        }

        if (!string.IsNullOrEmpty(user.PasswordHash) &&
            _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.CurrentPassword) == PasswordVerificationResult.Failed)
        {
            return BadRequest(new { message = "Kata sandi saat ini salah." });
        }

        user.PasswordHash = _passwordHasher.HashPassword(user, request.NewPassword);
        _users.ReplaceOne(filter, user);

        return Ok(new { message = "Kata sandi berhasil diperbarui." });
    }

    // GET: api/auth/me
    // Memeriksa sesi admin atau pengguna biasa.
    [HttpGet("me")]
    [Authorize]
    public IActionResult GetCurrentUser()
    {
        string? id = User.FindFirst(
            ClaimTypes.NameIdentifier
        )?.Value;

        string? name = User.FindFirst(
            ClaimTypes.Name
        )?.Value;

        string? email = User.FindFirst(
            ClaimTypes.Email
        )?.Value ?? id;

        string? picture = User.FindFirst(
            "picture"
        )?.Value;

        string? role = User.FindFirst(
            ClaimTypes.Role
        )?.Value;

        return Ok(new
        {
            user = new
            {
                id,
                name,
                email,
                picture,
                role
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
            CreateCookieDeletionOptions()
        );

        Response.Cookies.Delete(
            UserAccessTokenCookieName,
            CreateCookieDeletionOptions()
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

    // Pengaturan ketika menghapus cookie.
    private CookieOptions CreateCookieDeletionOptions()
    {
        return new CookieOptions
        {
            HttpOnly = true,
            Secure = !_environment.IsDevelopment(),
            SameSite = SameSiteMode.Lax,
            Path = "/"
        };
    }
}
