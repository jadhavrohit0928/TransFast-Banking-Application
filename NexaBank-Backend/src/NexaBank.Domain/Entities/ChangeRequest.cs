namespace NexaBank.Domain.Entities;

public class ChangeRequest
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string RequestNumber { get; set; } = string.Empty;   // REQ-20260302-XXXX
    public string Type { get; set; } = string.Empty;   // TransferCancel | AccountChange | Other
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending";      // Pending | Approved | Rejected
    public string? RelatedTransactionId { get; set; }           // optional transaction link
    public string? AdminNote { get; set; }                    // bank/admin response note
    public DateTime RequestedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ReviewedAt { get; set; }

    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
}
