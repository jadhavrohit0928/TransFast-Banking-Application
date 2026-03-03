using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using NexaBank.Application.DTOs.Support;
using NexaBank.Application.Interfaces;

namespace NexaBank.API.Controllers;
// ─── KycController ────────────────────────────────────────────────────────
// FILE: src/NexaBank.API/Controllers/KycController.cs

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class KycController : ControllerBase
{
    private readonly IKycService _service;
    public KycController(IKycService s) => _service = s;
    [HttpGet("status")]
    public async Task<IActionResult> Status() =>
        Ok(new { success = true, data = await _service.GetKycStatusAsync(GetUserId()) });
    [HttpPost("aadhaar")]
    public async Task<IActionResult> VerifyAadhaar([FromBody] string aadhaar)
    {
        await _service.VerifyAadhaarAsync(GetUserId(), aadhaar);
        return Ok(new { success = true, message = "Aadhaar verified." });
    }
    [HttpPost("pan")]
    public async Task<IActionResult> VerifyPan([FromBody] string pan)
    {
        await _service.VerifyPanAsync(GetUserId(), pan);
        return Ok(new { success = true, message = "PAN verified." });
    }
    private Guid GetUserId() => Guid.Parse(
        User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new UnauthorizedAccessException());
}
