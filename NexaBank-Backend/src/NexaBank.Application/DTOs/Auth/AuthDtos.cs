namespace NexaBank.Application.DTOs.Auth;

public class RegisterDto
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;       // NEW from architecture
    public string AadhaarNumber { get; set; } = string.Empty;       // NEW from architecture
    public string SelectedBank { get; set; } = string.Empty;       // NEW bank dropdown
    public string ProfilePhotoUrl { get; set; } = string.Empty;     // NEW photo upload
}

public class LoginDto
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class AuthResponseDto
{
    public string Token { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public bool IsKycComplete { get; set; } = false;
    public bool HasAccount { get; set; } = false;   // tells frontend if account exists yet
    public DateTime ExpiresAt { get; set; }
    // ADD inside AuthResponseDto class:
    public string Role { get; set; } = "User";   // User | Admin | BankManager

}
