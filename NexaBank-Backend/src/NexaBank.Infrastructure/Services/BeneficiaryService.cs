using Microsoft.EntityFrameworkCore;
using NexaBank.Application.DTOs.Benificiary;
using NexaBank.Application.Interfaces;
using NexaBank.Domain.Entities;
using NexaBank.Infrastructure.Data;

namespace NexaBank.Infrastructure.Services;

public class BeneficiaryService : IBeneficiaryService
{
    private readonly ApplicationDbContext _db;
    public BeneficiaryService(ApplicationDbContext db) => _db = db;

    public async Task<BeneficiaryDto> AddBeneficiaryAsync(Guid userId, AddBeneficiaryDto dto)
    {
        var existing = await _db.Beneficiaries.AnyAsync(
            b => b.UserId == userId && b.AccountNumber == dto.AccountNumber && b.IsActive);
        if (existing)
            throw new InvalidOperationException("This beneficiary already exists.");

        var b = new Beneficiary
        {
            UserId = userId,
            Name = dto.Name.Trim(),
            AccountNumber = dto.AccountNumber.Trim(),
            BankName = dto.BankName.Trim(),
            IfscCode = dto.IfscCode.Trim().ToUpper(),
            Nickname = dto.Nickname.Trim()
        };
        _db.Beneficiaries.Add(b);
        await _db.SaveChangesAsync();
        return Map(b);
    }

    public async Task<List<BeneficiaryDto>> GetBeneficiariesAsync(Guid userId) =>
        await _db.Beneficiaries
            .Where(b => b.UserId == userId && b.IsActive)
            .OrderBy(b => b.Name)
            .Select(b => new BeneficiaryDto
            {
                Id = b.Id,
                Name = b.Name,
                AccountNumber = b.AccountNumber,
                BankName = b.BankName,
                IfscCode = b.IfscCode,
                Nickname = b.Nickname,
                CreatedAt = b.CreatedAt
            }).ToListAsync();

    public async Task<bool> DeleteBeneficiaryAsync(Guid beneficiaryId, Guid userId)
    {
        var b = await _db.Beneficiaries
            .FirstOrDefaultAsync(b => b.Id == beneficiaryId && b.UserId == userId)
            ?? throw new KeyNotFoundException("Beneficiary not found.");
        b.IsActive = false;
        await _db.SaveChangesAsync();
        return true;
    }

    private static BeneficiaryDto Map(Beneficiary b) => new()
    {
        Id = b.Id,
        Name = b.Name,
        AccountNumber = b.AccountNumber,
        BankName = b.BankName,
        IfscCode = b.IfscCode,
        Nickname = b.Nickname,
        CreatedAt = b.CreatedAt
    };
}
