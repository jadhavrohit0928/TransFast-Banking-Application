namespace NexaBank.Domain.Entities;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;       // from architecture
    public string AadhaarNumber { get; set; } = string.Empty;      // from architecture
    public string PanNumber { get; set; } = string.Empty;      // from architecture
    public string ProfilePhotoUrl { get; set; } = string.Empty;    // from architecture
    public string SelectedBank { get; set; } = string.Empty;      // bank dropdown

    // KYC status flags
    public bool IsAadhaarVerified { get; set; } = false;
    public bool IsPanVerified { get; set; } = false;
    public bool IsPhoneVerified { get; set; } = false;
    public bool IsEmailVerified { get; set; } = false;
    public bool IsKycComplete { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
    // ADD this property inside the User class (after IsActive):
    public string Role { get; set; } = "User";   // User | Admin | BankManager


    // Navigation properties
    public ICollection<Account> Accounts { get; set; } = new List<Account>();
    public ICollection<Beneficiary> Beneficiaries { get; set; } = new List<Beneficiary>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    public ICollection<SupportTicket> SupportTickets { get; set; } = new List<SupportTicket>();
}
