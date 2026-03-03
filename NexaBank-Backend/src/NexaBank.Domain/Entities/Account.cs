namespace NexaBank.Domain.Entities;

public class Account
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string AccountNumber { get; set; } = string.Empty;
    public string AccountType { get; set; } = string.Empty;  // Savings | Current | Deposit
    public decimal Balance { get; set; } = 0;
    public decimal InitialDeposit { get; set; } = 0;
    public bool IsActive { get; set; } = true;
    public string Status { get; set; } = "Active";     // Active | Suspended | Closed
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    //foreign keys
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    // Notification 
    public ICollection<Transaction> SentTransactions { get; set; } = new List<Transaction>();
    public ICollection<Transaction> ReceivedTransactions { get; set; } = new List<Transaction>();
}
