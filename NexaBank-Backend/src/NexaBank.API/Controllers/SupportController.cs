using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using NexaBank.Application.DTOs.Support;
using NexaBank.Application.Interfaces;

namespace NexaBank.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SupportController : ControllerBase
{
    private readonly ISupportService _service;
    public SupportController(ISupportService s) => _service = s;

    [HttpGet]
    public async Task<IActionResult> GetTickets() =>
        Ok(new { success = true, data = await _service.GetMyTicketsAsync(GetUserId()) });

    [HttpPost]
    public async Task<IActionResult> CreateTicket([FromBody] CreateTicketDto dto)
    {
        var result = await _service.CreateTicketAsync(GetUserId(), dto);
        return Ok(new { success = true, message = "Ticket raised.", data = result });
    }

    private Guid GetUserId() =>
        Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new UnauthorizedAccessException());
}



