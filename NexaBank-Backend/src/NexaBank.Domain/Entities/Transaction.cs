namespace NexaBank.Domain.Entities;

public class Transaction
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string TransactionId { get; set; } = string.Empty;

    public Guid FromAccountId { get; set; }
    public Account FromAccount { get; set; } = null!;

    public Guid ToAccountId { get; set; }
    public Account ToAccount { get; set; } = null!;

    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
    public string TransferType { get; set; } = "IMPS";    // NEFT | IMPS | RTGS
    public string Status { get; set; } = "Completed"; // Completed | Pending | Failed
    public string Type { get; set; } = "Transfer";  // Transfer | Deposit | Withdrawal
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
