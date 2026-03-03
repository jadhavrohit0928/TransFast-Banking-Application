using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BC = BCrypt.Net.BCrypt;
using NexaBank.Application.DTOs.Auth;
using NexaBank.Application.Interfaces;
using NexaBank.Domain.Entities;
using NexaBank.Infrastructure.Data;

namespace NexaBank.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly ApplicationDbContext _db;
    private readonly IConfiguration _config;

    public AuthService(ApplicationDbContext db, IConfiguration config)
    { _db = db; _config = config; }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        if (await _db.Users.AnyAsync(u => u.Email.ToLower() == dto.Email.ToLower()))
            throw new InvalidOperationException("An account with this email already exists.");

        var user = new User
        {
            FirstName = dto.FirstName.Trim(),
            LastName = dto.LastName.Trim(),
            Email = dto.Email.ToLower().Trim(),
            PhoneNumber = dto.PhoneNumber.Trim(),
            Address = dto.Address.Trim(),
            AadhaarNumber = dto.AadhaarNumber.Trim(),
            SelectedBank = dto.SelectedBank.Trim(),
            ProfilePhotoUrl = dto.ProfilePhotoUrl.Trim(),
            PasswordHash = BC.HashPassword(dto.Password, workFactor: 12)
        };
        _db.Users.Add(user);

        // ✅ NO ACCOUNT CREATED HERE — user creates manually
        // Send welcome notification
        _db.Notifications.Add(new Domain.Entities.Notification
        {
            UserId = user.Id,
            Title = "Welcome to NexaBank! 🎉",
            Message = "Your account has been created. Please create a bank account to get started.",
            Type = "Info"
        });

        await _db.SaveChangesAsync();
        return GenerateToken(user, hasAccount: false);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower());
        if (user == null || !BC.Verify(dto.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid email or password.");
        if (!user.IsActive)
            throw new UnauthorizedAccessException("Account is deactivated.");

        var hasAccount = await _db.Accounts.AnyAsync(a => a.UserId == user.Id && a.IsActive);
        return GenerateToken(user, hasAccount);
    }

    public async Task<bool> ChangePasswordAsync(Guid userId, string current, string newPass)
    {
        var user = await _db.Users.FindAsync(userId)
            ?? throw new KeyNotFoundException("User not found.");
        if (!BC.Verify(current, user.PasswordHash))
            throw new InvalidOperationException("Current password is incorrect.");
        user.PasswordHash = BC.HashPassword(newPass, workFactor: 12);
        await _db.SaveChangesAsync();
        return true;
    }

    private AuthResponseDto GenerateToken(User user, bool hasAccount)
    {
        var jwt = _config.GetSection("JwtSettings");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["SecretKey"]!));
        var expiry = DateTime.UtcNow.AddMinutes(Convert.ToDouble(jwt["ExpiryInMinutes"]));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var claims = new[]
        {
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim(ClaimTypes.Email,          user.Email),
        new Claim(ClaimTypes.Name,           user.FirstName),
        new Claim(ClaimTypes.Role,           user.Role),      // ← ADD THIS LINE
        };

        var token = new JwtSecurityToken(
            issuer: jwt["Issuer"], audience: jwt["Audience"],
            claims: claims, expires: expiry, signingCredentials: creds);
        return new AuthResponseDto
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email,
            Role = user.Role,          // ← ADD THIS
            IsKycComplete = user.IsKycComplete,
            HasAccount = hasAccount,
            ExpiresAt = expiry
        };

    }
}
