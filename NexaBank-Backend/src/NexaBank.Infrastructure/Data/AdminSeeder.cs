using BC = BCrypt.Net.BCrypt;
using NexaBank.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace NexaBank.Infrastructure.Data;

public static class AdminSeeder
{
    public static async Task SeedAsync(ApplicationDbContext db)
    {
        // ── Seed Admin ──────────────────────────────────────────────
        if (!await db.Users.AnyAsync(u => u.Role == "Admin"))
        {
            db.Users.Add(new User
            {
                FirstName = "Super",
                LastName = "Admin",
                Email = "admin@nexabank.com",
                PasswordHash = BC.HashPassword("Admin@12345", 12),
                PhoneNumber = "9000000000",
                Role = "Admin",
                IsActive = true,
                IsKycComplete = true
            });
        }

        // ── Seed Bank Manager accounts (one per bank) ────────────────
        var banks = new[]
        {
            ("SBI",          "sbi@nexabank.com",      "Sbi@12345"),
            ("HDFC Bank",    "hdfc@nexabank.com",     "Hdfc@12345"),
            ("ICICI Bank",   "icici@nexabank.com",    "Icici@12345"),
            ("Axis Bank",    "axis@nexabank.com",     "Axis@12345"),
            ("Bank of Baroda","bob@nexabank.com",     "Bob@12345"),
            ("Punjab National Bank","pnb@nexabank.com","Pnb@12345"),
            ("Kotak Mahindra","kotak@nexabank.com",   "Kotak@12345"),
            ("Yes Bank",     "yes@nexabank.com",      "Yes@12345"),
            ("IndusInd Bank", "indusind@nexabank.com","Indusind@12345"),
            ("IDFC First Bank","idfc@nexabank.com",   "Idfc@12345"),
        };

        foreach (var (bankName, email, pass) in banks)
        {
            if (!await db.Users.AnyAsync(u => u.Email == email))
            {
                db.Users.Add(new User
                {
                    FirstName = bankName,
                    LastName = "Manager",
                    Email = email,
                    PasswordHash = BC.HashPassword(pass, 12),
                    PhoneNumber = "9000000001",
                    SelectedBank = bankName,
                    Role = "BankManager",
                    IsActive = true,
                    IsKycComplete = true
                });
            }
        }

        await db.SaveChangesAsync();
    }
}
