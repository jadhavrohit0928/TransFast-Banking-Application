namespace NexaBank.Application.DTOs.Account;

// What frontend sends when creating an account manually
public class CreateAccountDto
{
    public string AccountType { get; set; } = string.Empty;  // Savings | Current | Deposit
    public decimal InitialDeposit { get; set; } = 0;
}

// What backend returns for an account
public class AccountDto
{
    public Guid Id { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public string AccountType { get; set; } = string.Empty;
    public decimal Balance { get; set; }
    public decimal InitialDeposit { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public string OwnerName { get; set; } = string.Empty;
}

