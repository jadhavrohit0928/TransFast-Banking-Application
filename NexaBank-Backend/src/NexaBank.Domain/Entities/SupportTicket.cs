namespace NexaBank.Domain.Entities;

public class SupportTicket
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string TicketNumber { get; set; } = string.Empty;  // TKT-20260227-XXXX
    public string Subject { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;   // Transfer | Account | KYC | Other
    public string Status { get; set; } = "Open";         // Open | InProgress | Resolved | Closed
    public string Priority { get; set; } = "Medium";       // Low | Medium | High
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
}
