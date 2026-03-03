using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using NexaBank.Application.DTOs.Support;
using NexaBank.Application.Interfaces;

namespace NexaBank.API.Controllers;

// ─── NotificationController ───────────────────────────────────────────────
// FILE: src/NexaBank.API/Controllers/NotificationController.cs

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationController : ControllerBase
{
    private readonly INotificationService _service;
    public NotificationController(INotificationService s) => _service = s;
    [HttpGet]
    public async Task<IActionResult> Get() =>
        Ok(new { success = true, data = await _service.GetNotificationsAsync(GetUserId()) });
    [HttpPost("mark-read")]
    public async Task<IActionResult> MarkRead()
    {
        await _service.MarkAllReadAsync(GetUserId());
        return Ok(new { success = true });
    }
    private Guid GetUserId() => Guid.Parse(
        User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new UnauthorizedAccessException());
}