using Microsoft.EntityFrameworkCore;
using NexaBank.Application.Interfaces;
using NexaBank.Infrastructure.Data;

namespace NexaBank.Infrastructure.Services;

public class KycService : IKycService
{
    private readonly ApplicationDbContext _db;
    public KycService(ApplicationDbContext db) => _db = db;

    public async Task<bool> VerifyAadhaarAsync(Guid userId, string aadhaarNumber)
    {
        if (aadhaarNumber.Length != 12 || !aadhaarNumber.All(char.IsDigit))
            throw new InvalidOperationException("Aadhaar must be 12 digits.");
        var user = await _db.Users.FindAsync(userId)
            ?? throw new KeyNotFoundException("User not found.");
        user.AadhaarNumber = aadhaarNumber;
        user.IsAadhaarVerified = true;
        if (user.IsPanVerified) user.IsKycComplete = true;
        _db.Notifications.Add(new Domain.Entities.Notification
        {
            UserId = userId,
            Title = "Aadhaar Verified ✅",
            Message = "Your Aadhaar number has been successfully verified.",
            Type = "Success"
        });
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> VerifyPanAsync(Guid userId, string panNumber)
    {
        if (panNumber.Length != 10)
            throw new InvalidOperationException("PAN must be 10 characters.");
        var user = await _db.Users.FindAsync(userId)
            ?? throw new KeyNotFoundException("User not found.");
        user.PanNumber = panNumber.ToUpper();
        user.IsPanVerified = true;
        if (user.IsAadhaarVerified) user.IsKycComplete = true;
        _db.Notifications.Add(new Domain.Entities.Notification
        {
            UserId = userId,
            Title = "PAN Verified ✅",
            Message = "Your PAN card has been successfully verified.",
            Type = "Success"
        });
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<object> GetKycStatusAsync(Guid userId)
    {
        var user = await _db.Users.FindAsync(userId)
            ?? throw new KeyNotFoundException("User not found.");
        return new
        {
            user.IsAadhaarVerified,
            user.IsPanVerified,
            user.IsPhoneVerified,
            user.IsEmailVerified,
            user.IsKycComplete
        };
    }
}
