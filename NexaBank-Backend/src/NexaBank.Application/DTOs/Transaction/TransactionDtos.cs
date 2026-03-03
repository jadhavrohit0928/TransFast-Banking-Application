namespace NexaBank.Application.DTOs.Transaction;

public class TransferDto
{
    public string ToAccountNumber { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
    public string TransferType { get; set; } = "IMPS";  // NEFT | IMPS | RTGS
}

public class TransactionDto
{
    public Guid Id { get; set; }
    public string TransactionId { get; set; } = string.Empty;
    public Guid FromAccountId { get; set; }
    public string FromAccountNumber { get; set; } = string.Empty;
    public Guid ToAccountId { get; set; }
    public string ToAccountNumber { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Description { get; set; } = string.Empty;
    public string TransferType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
