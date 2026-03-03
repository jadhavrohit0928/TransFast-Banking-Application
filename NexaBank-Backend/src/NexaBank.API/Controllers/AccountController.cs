using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using NexaBank.Application.DTOs.Account;
using NexaBank.Application.Interfaces;

namespace NexaBank.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AccountController : ControllerBase
{
    private readonly IAccountService _accountService;
    public AccountController(IAccountService s) => _accountService = s;

    // POST api/account/create  ? USER MANUALLY CREATES ACCOUNT
    [HttpPost("create")]
    public async Task<IActionResult> CreateAccount([FromBody] CreateAccountDto dto)
    {
        try
        {
            var userId = GetUserId();
            var result = await _accountService.CreateAccountAsync(userId, dto);
            return Ok(new { success = true, message = "Account created successfully.", data = result });
        }
        catch (InvalidOperationException ex)
        { return BadRequest(new { success = false, message = ex.Message }); }
    }

    // GET api/account/my-accounts
    [HttpGet("my-accounts")]
    public async Task<IActionResult> GetMyAccounts()
    {
        var accounts = await _accountService.GetMyAccountsAsync(GetUserId());
        return Ok(new { success = true, data = accounts });
    }

    // GET api/account/has-account
    [HttpGet("has-account")]
    public async Task<IActionResult> HasAccount()
    {
        var has = await _accountService.HasAccountAsync(GetUserId());
        return Ok(new { success = true, data = new { hasAccount = has } });
    }

    // GET api/account/{id}
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetAccount(Guid id)
    {
        var account = await _accountService.GetAccountByIdAsync(id, GetUserId());
        if (account == null) return NotFound(new { success = false, message = "Not found." });
        return Ok(new { success = true, data = account });
    }

    private Guid GetUserId() =>
        Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? throw new UnauthorizedAccessException());
}
