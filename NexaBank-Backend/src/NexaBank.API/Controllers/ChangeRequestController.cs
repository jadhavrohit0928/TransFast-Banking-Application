using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using NexaBank.Domain.Entities;
using NexaBank.Infrastructure.Data;

namespace NexaBank.API.Controllers;

[ApiController]
[Route("api/change-request")]
[Authorize]
public class ChangeRequestController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    public ChangeRequestController(ApplicationDbContext db) => _db = db;

    // POST — user submits a change request
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateChangeRequestDto dto)
    {
        var userId = GetUserId();
        var req = new ChangeRequest
        {
            UserId = userId,
            RequestNumber = $"REQ-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..4].ToUpper()}",
            Type = dto.Type,
            Description = dto.Description,
            RelatedTransactionId = dto.RelatedTransactionId,
            Status = "Pending"
        };
        _db.ChangeRequests.Add(req);

        // notify user
        _db.Notifications.Add(new Notification
        {
            UserId = userId,
            Title = "Change Request Submitted",
            Message = $"Your request {req.RequestNumber} has been sent to the bank.",
            Type = "Info"
        });
        await _db.SaveChangesAsync();
        return Ok(new
        {
            success = true,
            message = "Request submitted.",
            data = new
            {
                req.Id,
                req.RequestNumber,
                req.Status,
                req.RequestedAt
            }
        });
    }

    // GET — user's own requests
    [HttpGet("my")]
    public async Task<IActionResult> GetMine()
    {
        var userId = GetUserId();
        var reqs = await _db.ChangeRequests
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.RequestedAt)
            .Select(r => new {
                r.Id,
                r.RequestNumber,
                r.Type,
                r.Description,
                r.Status,
                r.AdminNote,
                r.RequestedAt,
                r.ReviewedAt
            }).ToListAsync();
        return Ok(new { success = true, data = reqs });
    }

    // GET all — admin/bank manager only
    [HttpGet("all")]
    [Authorize(Roles = "Admin,BankManager")]
    public async Task<IActionResult> GetAll()
    {
        var reqs = await _db.ChangeRequests.Include(r => r.User)
            .OrderByDescending(r => r.RequestedAt)
            .Select(r => new {
                r.Id,
                r.RequestNumber,
                r.Type,
                r.Description,
                r.Status,
                r.AdminNote,
                r.RequestedAt,
                r.ReviewedAt,
                UserName = r.User.FirstName + " " + r.User.LastName,
                UserEmail = r.User.Email
            }).ToListAsync();
        return Ok(new { success = true, data = reqs });
    }

    // PATCH — admin reviews request
    [HttpPatch("{id:guid}/review")]
    [Authorize(Roles = "Admin,BankManager")]
    public async Task<IActionResult> Review(Guid id, [FromBody] ReviewRequestDto dto)
    {
        var req = await _db.ChangeRequests.Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id)
            ?? throw new KeyNotFoundException();
        req.Status = dto.Approved ? "Approved" : "Rejected";
        req.AdminNote = dto.Note;
        req.ReviewedAt = DateTime.UtcNow;

        // notify user of outcome
        _db.Notifications.Add(new Notification
        {
            UserId = req.UserId,
            Title = $"Request {req.Status}",
            Message = $"Your request {req.RequestNumber} was {req.Status.ToLower()}. {dto.Note}",
            Type = dto.Approved ? "Success" : "Warning"
        });
        await _db.SaveChangesAsync();
        return Ok(new { success = true, message = $"Request {req.Status}." });
    }

    private Guid GetUserId() =>
        Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? throw new UnauthorizedAccessException());
}

// ── DTOs (add these to Application/DTOs/ or inline) ──────────────────
public record CreateChangeRequestDto(
    string Type,
    string Description,
    string? RelatedTransactionId
);
public record ReviewRequestDto(bool Approved, string Note);
