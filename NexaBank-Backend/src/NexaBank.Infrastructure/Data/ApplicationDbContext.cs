using Microsoft.EntityFrameworkCore;
using NexaBank.Domain.Entities;

namespace NexaBank.Infrastructure.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<Transaction> Transactions => Set<Transaction>();
    public DbSet<Beneficiary> Beneficiaries => Set<Beneficiary>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<SupportTicket> SupportTickets => Set<SupportTicket>();

    public DbSet<ChangeRequest> ChangeRequests => Set<ChangeRequest>();
    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.Entity<User>(e => {
            e.HasKey(u => u.Id);
            e.HasIndex(u => u.Email).IsUnique();
            e.Property(u => u.FirstName).HasMaxLength(100).IsRequired();
            e.Property(u => u.LastName).HasMaxLength(100).IsRequired();
            e.Property(u => u.Email).HasMaxLength(200).IsRequired();
            e.Property(u => u.AadhaarNumber).HasMaxLength(12);
            e.Property(u => u.PanNumber).HasMaxLength(10);
        });

        builder.Entity<Account>(e => {
            e.HasKey(a => a.Id);
            e.HasIndex(a => a.AccountNumber).IsUnique();
            e.Property(a => a.Balance).HasPrecision(18, 2);
            e.Property(a => a.InitialDeposit).HasPrecision(18, 2);
            e.HasOne(a => a.User).WithMany(u => u.Accounts)
             .HasForeignKey(a => a.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Transaction>(e => {
            e.HasKey(t => t.Id);
            e.Property(t => t.Amount).HasPrecision(18, 2);
            e.HasOne(t => t.FromAccount).WithMany(a => a.SentTransactions)
             .HasForeignKey(t => t.FromAccountId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(t => t.ToAccount).WithMany(a => a.ReceivedTransactions)
             .HasForeignKey(t => t.ToAccountId).OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Beneficiary>(e => {
            e.HasKey(b => b.Id);
            e.HasOne(b => b.User).WithMany(u => u.Beneficiaries)
             .HasForeignKey(b => b.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Notification>(e => {
            e.HasKey(n => n.Id);
            e.HasOne(n => n.User).WithMany(u => u.Notifications)
             .HasForeignKey(n => n.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<SupportTicket>(e => {
            e.HasKey(s => s.Id);
            e.HasOne(s => s.User).WithMany(u => u.SupportTickets)
             .HasForeignKey(s => s.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ChangeRequest>(e =>
        {
            e.HasKey(c => c.Id);
            e.HasOne(c => c.User).WithMany()
             .HasForeignKey(c => c.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        }
}
