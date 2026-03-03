using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NexaBank.Application.DTOs.Benificiary;
using NexaBank.Application.Interfaces;
using System.Security.Claims;

namespace NexaBank.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BeneficiaryController : ControllerBase
{
    private readonly IBeneficiaryService _service;
    public BeneficiaryController(IBeneficiaryService s) => _service = s;

    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(new { success = true, data = await _service.GetBeneficiariesAsync(GetUserId()) });

    [HttpPost]
    public async Task<IActionResult> Add([FromBody] AddBeneficiaryDto dto)
    {
        try { return Ok(new { success = true, data = await _service.AddBeneficiaryAsync(GetUserId(), dto) }); }
        catch (InvalidOperationException ex) { return BadRequest(new { success = false, message = ex.Message }); }
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        try { return Ok(new { success = true, message = "Beneficiary removed." }); }
        catch (KeyNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
    }

    private Guid GetUserId() =>
        Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? throw new UnauthorizedAccessException());
}

