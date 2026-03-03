using Microsoft.EntityFrameworkCore;
using NexaBank.Application.DTOs.Account;
using NexaBank.Application.Interfaces;
using NexaBank.Domain.Entities;
using NexaBank.Infrastructure.Data;

namespace NexaBank.Infrastructure.Services;

public class AccountService : IAccountService
{
    private readonly ApplicationDbContext _db;
    public AccountService(ApplicationDbContext db) => _db = db;

    // ? User manually creates their account
    public async Task<AccountDto> CreateAccountAsync(Guid userId, CreateAccountDto dto)
    {
        var validTypes = new[] { "Savings", "Current", "Deposit" };
        if (!validTypes.Contains(dto.AccountType))
            throw new InvalidOperationException("Account type must be Savings, Current, or Deposit.");

        // ? Minimum balance validation — Rs.10,000
        if (dto.InitialDeposit < 10000)
            throw new InvalidOperationException(
                "Minimum initial deposit is ?10,000. Please deposit at least ?10,000 to open an account.");

        var account = new Account
        {
            AccountNumber = $"NXB{DateTime.UtcNow:yyyyMMddHHmm}{new Random().Next(100, 999)}",
            AccountType = dto.AccountType,
            Balance = dto.InitialDeposit,
            InitialDeposit = dto.InitialDeposit,
            Status = "Active",
            UserId = userId
        };
        _db.Accounts.Add(account);

        _db.Notifications.Add(new Notification
        {
            UserId = userId,
            Title = "? Account Opened!",
            Message = $"{dto.AccountType} account {account.AccountNumber} opened with ?{dto.InitialDeposit:N2}.",
            Type = "Success"
        });
        await _db.SaveChangesAsync();

        var user = await _db.Users.FindAsync(userId);
        return new AccountDto
        {
            Id = account.Id,
            AccountNumber = account.AccountNumber,
            AccountType = account.AccountType,
            Balance = account.Balance,
            InitialDeposit = account.InitialDeposit,
            Status = account.Status,
            IsActive = account.IsActive,
            CreatedAt = account.CreatedAt,
            OwnerName = user != null ? $"{user.FirstName} {user.LastName}" : string.Empty
        };
    }


    public async Task<bool> HasAccountAsync(Guid userId) =>
        await _db.Accounts.AnyAsync(a => a.UserId == userId && a.IsActive);
    
    public async Task<List<AccountDto>> GetMyAccountsAsync(Guid userId)
    {
        return await _db.Accounts.Include(a => a.User)
            .Where(a => a.UserId == userId && a.IsActive)
            .Select(a => new AccountDto
            {
                Id = a.Id,
                AccountNumber = a.AccountNumber,
                AccountType = a.AccountType,
                Balance = a.Balance,
                InitialDeposit = a.InitialDeposit,
                Status = a.Status,
                IsActive = a.IsActive,
                CreatedAt = a.CreatedAt,
                OwnerName = a.User.FirstName + " " + a.User.LastName
            }).ToListAsync();
    }

    public async Task<AccountDto?> GetAccountByIdAsync(Guid accountId, Guid userId)
    {
        var a = await _db.Accounts.Include(a => a.User)
            .FirstOrDefaultAsync(a => a.Id == accountId && a.UserId == userId);
        if (a == null) return null;
        return new AccountDto
        {
            Id = a.Id,
            AccountNumber = a.AccountNumber,
            AccountType = a.AccountType,
            Balance = a.Balance,
            InitialDeposit = a.InitialDeposit,
            Status = a.Status,
            IsActive = a.IsActive,
            CreatedAt = a.CreatedAt,
            OwnerName = a.User.FirstName + " " + a.User.LastName
        };
    }
}
