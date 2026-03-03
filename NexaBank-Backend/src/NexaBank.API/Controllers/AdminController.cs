using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NexaBank.Infrastructure.Data;

namespace NexaBank.API.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    public AdminController(ApplicationDbContext db) => _db = db;

    // ── GET api/admin/stats ─────────────────────────────────────────
    // Overall system stats for admin home dashboard
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        return Ok(new
        {
            success = true,
            data = new
            {
                TotalBanks = 10,
                TotalCustomers = await _db.Users.CountAsync(u => u.Role == "User"),
                TotalAccounts = await _db.Accounts.CountAsync(a => a.IsActive),
                TotalTransactions = await _db.Transactions.CountAsync(),
                SystemBalance = await _db.Accounts.Where(a => a.IsActive).SumAsync(a => a.Balance),
                OpenTickets = await _db.SupportTickets.CountAsync(t => t.Status == "Open"),
                KycPending = await _db.Users.CountAsync(u => u.Role == "User" && !u.IsKycComplete),
            }
        });
    }

    // ── GET api/admin/banks ─────────────────────────────────────────
    // Shows each bank's summary (customers, accounts, balance, open tickets)
    [HttpGet("banks")]
    public async Task<IActionResult> GetBanksOverview()
    {
        var banks = new[]
        {
            "State Bank of India","HDFC Bank","ICICI Bank","Axis Bank",
            "Bank of Baroda","Punjab National Bank","Kotak Mahindra",
            "Yes Bank","IndusInd Bank","IDFC First Bank"
        };

        var result = new List<object>();
        foreach (var bank in banks)
        {
            var customers = await _db.Users
                .Where(u => u.SelectedBank == bank && u.Role == "User")
                .ToListAsync();
            var customerIds = customers.Select(c => c.Id).ToList();
            var accounts = await _db.Accounts
                .Where(a => customerIds.Contains(a.UserId) && a.IsActive)
                .ToListAsync();
            var manager = await _db.Users
                .FirstOrDefaultAsync(u => u.SelectedBank == bank && u.Role == "BankManager");
            var openTickets = await _db.SupportTickets
                .CountAsync(t => customerIds.Contains(t.UserId) && t.Status == "Open");

            result.Add(new
            {
                BankName = bank,
                ManagerEmail = manager?.Email ?? "Not assigned",
                ManagerActive = manager?.IsActive ?? false,
                TotalCustomers = customers.Count,
                TotalAccounts = accounts.Count,
                TotalBalance = accounts.Sum(a => a.Balance),
                OpenTickets = openTickets,
                KycPending = customers.Count(c => !c.IsKycComplete),
            });
        }
        return Ok(new { success = true, data = result });
    }

    // ── PATCH api/admin/banks/{bankName}/toggle ─────────────────────
    // Admin suspends or reactivates a bank manager
    [HttpPatch("banks/toggle")]
    public async Task<IActionResult> ToggleBankManager([FromBody] ToggleBankDto dto)
    {
        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.SelectedBank == dto.BankName && u.Role == "BankManager")
            ?? throw new KeyNotFoundException("Bank manager not found.");
        manager.IsActive = dto.IsActive;
        await _db.SaveChangesAsync();
        return Ok(new { success = true, message = $"{dto.BankName} manager {(dto.IsActive ? "activated" : "suspended")}." });
    }

    // ── GET api/admin/transactions ──────────────────────────────────
    // Admin views all transactions system-wide
    [HttpGet("transactions")]
    public async Task<IActionResult> GetAllTransactions()
    {
        var txns = await _db.Transactions
            .Include(t => t.FromAccount).ThenInclude(a => a.User)
            .Include(t => t.ToAccount).ThenInclude(a => a.User)
            .OrderByDescending(t => t.CreatedAt).Take(500)
            .Select(t => new {
                t.TransactionId,
                t.Amount,
                t.TransferType,
                t.Status,
                t.CreatedAt,
                FromUser = t.FromAccount.User.FirstName + " " + t.FromAccount.User.LastName,
                FromBank = t.FromAccount.User.SelectedBank,
                ToUser = t.ToAccount.User.FirstName + " " + t.ToAccount.User.LastName,
                ToBank = t.ToAccount.User.SelectedBank,
            }).ToListAsync();
        return Ok(new { success = true, data = txns });
    }
}

// DTO for toggle
public record ToggleBankDto(string BankName, bool IsActive);
