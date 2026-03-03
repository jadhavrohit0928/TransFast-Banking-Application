using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using NexaBank.Domain.Entities;
using NexaBank.Infrastructure.Data;

namespace NexaBank.API.Controllers;

[ApiController]
[Route("api/bank")]
[Authorize(Roles = "BankManager")]
public class BankManagerController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    public BankManagerController(ApplicationDbContext db) => _db = db;

    // Gets the bank name of the logged-in manager
    private async Task<string> GetMyBank()
    {
        var email = User.FindFirst(ClaimTypes.Email)?.Value ?? "";
        var me = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        return me?.SelectedBank ?? string.Empty;
    }

    // ── GET api/bank/stats ─────────────────────────────────────────
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var bank = await GetMyBank();
        var customers = await _db.Users
            .Where(u => u.SelectedBank == bank && u.Role == "User").ToListAsync();
        var ids = customers.Select(c => c.Id).ToList();
        var accounts = await _db.Accounts
            .Where(a => ids.Contains(a.UserId) && a.IsActive).ToListAsync();
        var openTickets = await _db.SupportTickets
            .CountAsync(t => ids.Contains(t.UserId) && t.Status == "Open");

        return Ok(new
        {
            success = true,
            data = new
            {
                BankName = bank,
                TotalCustomers = customers.Count,
                TotalAccounts = accounts.Count,
                TotalBalance = accounts.Sum(a => a.Balance),
                LowBalanceAccounts = accounts.Count(a => a.Balance < 10000),
                OpenTickets = openTickets,
                KycPending = customers.Count(c => !c.IsKycComplete),
            }
        });
    }

    // ── GET api/bank/customers ─────────────────────────────────────
    [HttpGet("customers")]
    public async Task<IActionResult> GetCustomers()
    {
        var bank = await GetMyBank();
        var customers = await _db.Users
            .Include(u => u.Accounts)
            .Where(u => u.SelectedBank == bank && u.Role == "User")
            .Select(u => new {
                u.Id,
                u.FirstName,
                u.LastName,
                u.Email,
                u.PhoneNumber,
                u.IsKycComplete,
                u.IsActive,
                u.CreatedAt,
                Accounts = u.Accounts.Where(a => a.IsActive).Select(a => new {
                    a.Id,
                    a.AccountNumber,
                    a.AccountType,
                    a.Balance,
                    a.Status
                }).ToList()
            }).ToListAsync();
        return Ok(new { success = true, data = customers });
    }

    // ── GET api/bank/tickets ────────────────────────────────────────
    // Bank sees ONLY their own customers' tickets
    [HttpGet("tickets")]
    public async Task<IActionResult> GetTickets()
    {
        var bank = await GetMyBank();
        var customerIds = await _db.Users
            .Where(u => u.SelectedBank == bank && u.Role == "User")
            .Select(u => u.Id).ToListAsync();

        var tickets = await _db.SupportTickets
            .Include(t => t.User)
            .Where(t => customerIds.Contains(t.UserId))
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new {
                t.Id,
                t.TicketNumber,
                t.Subject,
                t.Description,
                t.Category,
                t.Status,
                t.Priority,
                t.CreatedAt,
                CustomerName = t.User.FirstName + " " + t.User.LastName,
                CustomerEmail = t.User.Email
            }).ToListAsync();
        return Ok(new { success = true, data = tickets });
    }

    // ── PATCH api/bank/tickets/{id}/resolve ─────────────────────────
    // Bank resolves a customer's ticket
    [HttpPatch("tickets/{id:guid}/resolve")]
    public async Task<IActionResult> ResolveTicket(Guid id, [FromBody] ResolveTicketDto dto)
    {
        var bank = await GetMyBank();
        var customerIds = await _db.Users
            .Where(u => u.SelectedBank == bank && u.Role == "User")
            .Select(u => u.Id).ToListAsync();

        var ticket = await _db.SupportTickets
            .FirstOrDefaultAsync(t => t.Id == id && customerIds.Contains(t.UserId))
            ?? throw new KeyNotFoundException("Ticket not found or not from your bank.");

        ticket.Status = dto.Status;   // InProgress | Resolved | Closed
        ticket.UpdatedAt = DateTime.UtcNow;

        // Notify the customer
        _db.Notifications.Add(new Notification
        {
            UserId = ticket.UserId,
            Title = $"Ticket {dto.Status}: {ticket.TicketNumber}",
            Message = $"Your ticket '{ticket.Subject}' has been {dto.Status.ToLower()} by {bank}. {dto.Note}",
            Type = dto.Status == "Resolved" ? "Success" : "Info"
        });
        await _db.SaveChangesAsync();
        return Ok(new { success = true, message = $"Ticket marked as {dto.Status}." });
    }

    // ── POST api/bank/add-money ─────────────────────────────────────
    // Bank adds money to a customer's account (to prevent zero balance)
    [HttpPost("add-money")]
    public async Task<IActionResult> AddMoney([FromBody] AddMoneyDto dto)
    {
        var bank = await GetMyBank();

        // Verify the account belongs to a customer of this bank
        var account = await _db.Accounts
            .Include(a => a.User)
            .FirstOrDefaultAsync(a => a.AccountNumber == dto.AccountNumber && a.IsActive)
            ?? throw new KeyNotFoundException("Account not found.");

        if (account.User.SelectedBank != bank)
            return BadRequest(new
            {
                success = false,
                message = "This account does not belong to your bank."
            });

        if (dto.Amount <= 0)
            return BadRequest(new
            {
                success = false,
                message = "Amount must be greater than zero."
            });

        account.Balance += dto.Amount;

        // Record a deposit transaction
        var txn = new Transaction
        {
            TransactionId = $"DEP-{DateTime.UtcNow:yyyyMMddHHmmss}",
            FromAccountId = account.Id,   // self deposit
            ToAccountId = account.Id,
            Amount = dto.Amount,
            TransferType = "BANK_DEPOSIT",
            Description = $"Bank deposit by {bank}",
            Status = "Completed",
            Type = "Deposit"
        };
        _db.Transactions.Add(txn);

        // Notify the customer
        _db.Notifications.Add(new Notification
        {
            UserId = account.UserId,
            Title = "💰 Money Added by Bank",
            Message = $"{bank} has added ₹{dto.Amount:N2} to your account {account.AccountNumber}. New balance: ₹{account.Balance:N2}",
            Type = "Success"
        });
        await _db.SaveChangesAsync();

        return Ok(new
        {
            success = true,
            message = $"₹{dto.Amount:N2} added to {account.AccountNumber} successfully.",
            data = new { account.AccountNumber, NewBalance = account.Balance }
        });
    }

    // ── GET api/bank/transactions ────────────────────────────────────
    [HttpGet("transactions")]
    public async Task<IActionResult> GetTransactions()
    {
        var bank = await GetMyBank();
        var customerIds = await _db.Users
            .Where(u => u.SelectedBank == bank && u.Role == "User")
            .Select(u => u.Id).ToListAsync();
        var accountIds = await _db.Accounts
            .Where(a => customerIds.Contains(a.UserId)).Select(a => a.Id).ToListAsync();

        var txns = await _db.Transactions
            .Include(t => t.FromAccount).ThenInclude(a => a.User)
            .Include(t => t.ToAccount).ThenInclude(a => a.User)
            .Where(t => accountIds.Contains(t.FromAccountId) || accountIds.Contains(t.ToAccountId))
            .OrderByDescending(t => t.CreatedAt).Take(200)
            .Select(t => new {
                t.TransactionId,
                t.Amount,
                t.TransferType,
                t.Description,
                t.Status,
                t.CreatedAt,
                FromUser = t.FromAccount.User.FirstName + " " + t.FromAccount.User.LastName,
                ToUser = t.ToAccount.User.FirstName + " " + t.ToAccount.User.LastName,
            }).ToListAsync();
        return Ok(new { success = true, data = txns });
    }
}

// DTOs
public record ResolveTicketDto(string Status, string Note);
public record AddMoneyDto(string AccountNumber, decimal Amount);
