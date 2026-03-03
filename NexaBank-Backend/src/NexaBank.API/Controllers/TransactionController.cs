using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using NexaBank.Application.DTOs.Transaction;
using NexaBank.Application.Interfaces;

namespace NexaBank.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TransactionController : ControllerBase
{
    private readonly ITransactionService _transactionService;

    public TransactionController(ITransactionService transactionService)
        => _transactionService = transactionService;

    /// <summary>
    /// Transfer funds to another account number.
    /// Uses a DB transaction for atomicity — both debit and credit happen together.
    /// </summary>
    [HttpPost("transfer")]
    public async Task<IActionResult> Transfer([FromBody] TransferDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new { success = false, message = "Invalid request." });

        try
        {
            var userId = GetCurrentUserId();
            var result = await _transactionService.TransferFundsAsync(userId, dto);
            return Ok(new { success = true, message = "Transfer completed successfully.", data = result });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

    /// <summary>Get full transaction history for the logged-in user's accounts.</summary>
    [HttpGet("history")]
    public async Task<IActionResult> GetHistory()
    {
        var userId = GetCurrentUserId();
        var result = await _transactionService.GetHistoryAsync(userId);
        return Ok(new { success = true, data = result });
    }

    private Guid GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? throw new UnauthorizedAccessException("User not identified.");
        return Guid.Parse(claim);
    }
}
