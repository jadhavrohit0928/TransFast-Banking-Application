using NexaBank.Application.DTOs.Account;
using NexaBank.Application.DTOs.Auth;
using NexaBank.Application.DTOs.Benificiary;
using NexaBank.Application.DTOs.Support;
using NexaBank.Application.DTOs.Transaction;

namespace NexaBank.Application.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
    Task<bool> ChangePasswordAsync(Guid userId, string currentPassword, string newPassword);
}

public interface IAccountService
{
    Task<AccountDto> CreateAccountAsync(Guid userId, CreateAccountDto dto);  // Manual creation
    Task<List<AccountDto>> GetMyAccountsAsync(Guid userId);
    Task<AccountDto?> GetAccountByIdAsync(Guid accountId, Guid userId);
    Task<bool> HasAccountAsync(Guid userId);
}

public interface ITransactionService
{
    Task<TransactionDto> TransferFundsAsync(Guid userId, TransferDto dto);
    Task<List<TransactionDto>> GetHistoryAsync(Guid userId);
}

public interface IBeneficiaryService
{
    Task<BeneficiaryDto> AddBeneficiaryAsync(Guid userId, AddBeneficiaryDto dto);
    Task<List<BeneficiaryDto>> GetBeneficiariesAsync(Guid userId);
    Task<bool> DeleteBeneficiaryAsync(Guid beneficiaryId, Guid userId);
}

public interface ISupportService
{
    Task<TicketDto> CreateTicketAsync(Guid userId, CreateTicketDto dto);
    Task<List<TicketDto>> GetMyTicketsAsync(Guid userId);
}

public interface INotificationService
{
    Task<List<object>> GetNotificationsAsync(Guid userId);
    Task<bool> MarkAllReadAsync(Guid userId);
}

public interface IKycService
{
    Task<bool> VerifyAadhaarAsync(Guid userId, string aadhaarNumber);
    Task<bool> VerifyPanAsync(Guid userId, string panNumber);
    Task<object> GetKycStatusAsync(Guid userId);
}
