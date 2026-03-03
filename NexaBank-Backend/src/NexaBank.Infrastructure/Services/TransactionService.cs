using Microsoft.EntityFrameworkCore;
using NexaBank.Application.DTOs.Transaction;
using NexaBank.Application.Interfaces;
using NexaBank.Domain.Entities;
using NexaBank.Infrastructure.Data;

namespace NexaBank.Infrastructure.Services;

public class TransactionService : ITransactionService
{
    private readonly ApplicationDbContext _db;
    public TransactionService(ApplicationDbContext db) => _db = db;

    public async Task<TransactionDto> TransferFundsAsync(Guid userId, TransferDto dto)
    {
        await using var dbTxn = await _db.Database.BeginTransactionAsync();
        try
        {
            var from = await _db.Accounts
                .FirstOrDefaultAsync(a => a.UserId == userId && a.IsActive)
                ?? throw new InvalidOperationException("Your account was not found.");

            var to = await _db.Accounts
                .FirstOrDefaultAsync(a => a.AccountNumber == dto.ToAccountNumber && a.IsActive)
                ?? throw new InvalidOperationException($"Account '{dto.ToAccountNumber}' not found.");

            if (from.Id == to.Id)
                throw new InvalidOperationException("Cannot transfer to your own account.");
            if (dto.Amount <= 0)
                throw new InvalidOperationException("Amount must be greater than zero.");
            if (dto.Amount > from.Balance)
                throw new InvalidOperationException($"Insufficient funds. Your balance is {from.Balance:N2}.");

            from.Balance -= dto.Amount;
            to.Balance += dto.Amount;

            var txnId = $"TXN-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..6].ToUpper()}";
            var txn = new Transaction
            {
                TransactionId = txnId,
                FromAccountId = from.Id,
                ToAccountId = to.Id,
                Amount = dto.Amount,
                Description = string.IsNullOrWhiteSpace(dto.Description)
                                    ? "Fund Transfer" : dto.Description.Trim(),
                Status = "Completed",
                Type = "Transfer"
            };
            _db.Transactions.Add(txn);

            await _db.SaveChangesAsync();
            await dbTxn.CommitAsync();

            return new TransactionDto
            {
                Id = txn.Id,
                TransactionId = txn.TransactionId,
                FromAccountId = from.Id,
                FromAccountNumber = from.AccountNumber,
                ToAccountId = to.Id,
                ToAccountNumber = to.AccountNumber,
                Amount = txn.Amount,
                Description = txn.Description,
                Status = txn.Status,
                Type = txn.Type,
                CreatedAt = txn.CreatedAt
            };
        }
        catch
        {
            await dbTxn.RollbackAsync();
            throw;
        }
    }

    public async Task<List<TransactionDto>> GetHistoryAsync(Guid userId)
    {
        var account = await _db.Accounts
            .FirstOrDefaultAsync(a => a.UserId == userId);
        if (account == null) return new List<TransactionDto>();

        return await _db.Transactions
            .Include(t => t.FromAccount)
            .Include(t => t.ToAccount)
            .Where(t => t.FromAccountId == account.Id || t.ToAccountId == account.Id)
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new TransactionDto
            {
                Id = t.Id,
                TransactionId = t.TransactionId,
                FromAccountId = t.FromAccountId,
                FromAccountNumber = t.FromAccount.AccountNumber,
                ToAccountId = t.ToAccountId,
                ToAccountNumber = t.ToAccount.AccountNumber,
                Amount = t.Amount,
                Description = t.Description,
                Status = t.Status,
                Type = t.Type,
                CreatedAt = t.CreatedAt
            })
            .ToListAsync();
    }
}



/*
 * using Microsoft.EntityFrameworkCore;
using NexaBank.Application.DTOs.Transaction;
using NexaBank.Application.Interfaces;
using NexaBank.Domain.Entities;
using NexaBank.Infrastructure.Data;

namespace NexaBank.Infrastructure.Services;

public class TransactionService : ITransactionService
{
    private readonly ApplicationDbContext _db;

    public TransactionService(ApplicationDbContext db) => _db = db;

    /// <summary>
    /// Transfers funds atomically using a database transaction.
    /// Either BOTH the debit and credit happen, or NEITHER does.
    /// This is the ACID principle in action.
    /// </summary>
    public async Task<TransactionDto> TransferFundsAsync(Guid userId, TransferDto dto)
    {
        // Start DB transaction — ensures atomicity
        await using var dbTxn = await _db.Database.BeginTransactionAsync();
        try
        {
            // Step 1: Get sender's account
            var fromAccount = await _db.Accounts
                .FirstOrDefaultAsync(a => a.UserId == userId && a.IsActive)
                ?? throw new InvalidOperationException("Your account was not found.");

            // Step 2: Get recipient's account
            var toAccount = await _db.Accounts
                .Include(a => a.User)
                .FirstOrDefaultAsync(a => a.AccountNumber == dto.ToAccountNumber && a.IsActive)
                ?? throw new InvalidOperationException($"Account '{dto.ToAccountNumber}' not found. Please verify the account number.");

            // Step 3: Business rule validations
            if (fromAccount.Id == toAccount.Id)
                throw new InvalidOperationException("You cannot transfer funds to your own account.");

            if (dto.Amount <= 0)
                throw new InvalidOperationException("Transfer amount must be greater than zero.");

            if (dto.Amount > fromAccount.Balance)
                throw new InvalidOperationException($"Insufficient funds. Your balance is ₹{fromAccount.Balance:N2}.");

            if (dto.Amount > 1_000_000)
                throw new InvalidOperationException("Single transfer limit is ₹10,00,000. Please contact support for higher amounts.");

            // Step 4: ✅ Debit sender, Credit receiver
            fromAccount.Balance -= dto.Amount;
            toAccount.Balance   += dto.Amount;

            // Step 5: Create transaction record
            var txnId = $"TXN-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..6].ToUpper()}";
            var transaction = new Transaction
            {
                TransactionId = txnId,
                FromAccountId = fromAccount.Id,
                ToAccountId   = toAccount.Id,
                Amount        = dto.Amount,
                Description   = string.IsNullOrWhiteSpace(dto.Description) ? "Fund Transfer" : dto.Description.Trim(),
                Status        = "Completed",
                Type          = "Transfer"
            };
            _db.Transactions.Add(transaction);

            // Step 6: Save + Commit — all changes persist together
            await _db.SaveChangesAsync();
            await dbTxn.CommitAsync();

            return new TransactionDto
            {
                Id                = transaction.Id,
                TransactionId     = transaction.TransactionId,
                FromAccountId     = fromAccount.Id,
                FromAccountNumber = fromAccount.AccountNumber,
                ToAccountId       = toAccount.Id,
                ToAccountNumber   = toAccount.AccountNumber,
                Amount            = transaction.Amount,
                Description       = transaction.Description,
                Status            = transaction.Status,
                Type              = transaction.Type,
                CreatedAt         = transaction.CreatedAt
            };
        }
        catch
        {
            // ✅ Rollback all changes if anything fails
            await dbTxn.RollbackAsync();
            throw; // Re-throw so controller can return proper error response
        }
    }

    public async Task<List<TransactionDto>> GetHistoryAsync(Guid userId)
    {
        var account = await _db.Accounts
            .FirstOrDefaultAsync(a => a.UserId == userId);

        if (account == null) return new List<TransactionDto>();

        return await _db.Transactions
            .Include(t => t.FromAccount)
            .Include(t => t.ToAccount)
            .Where(t => t.FromAccountId == account.Id || t.ToAccountId == account.Id)
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new TransactionDto
            {
                Id                = t.Id,
                TransactionId     = t.TransactionId,
                FromAccountId     = t.FromAccountId,
                FromAccountNumber = t.FromAccount.AccountNumber,
                ToAccountId       = t.ToAccountId,
                ToAccountNumber   = t.ToAccount.AccountNumber,
                Amount            = t.Amount,
                Description       = t.Description,
                Status            = t.Status,
                Type              = t.Type,
                CreatedAt         = t.CreatedAt
            })
            .ToListAsync();
    }
}
*/