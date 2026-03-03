using Microsoft.EntityFrameworkCore;
using NexaBank.Application.DTOs.Support;
using NexaBank.Application.Interfaces;
using NexaBank.Domain.Entities;
using NexaBank.Infrastructure.Data;

namespace NexaBank.Infrastructure.Services;

public class SupportService : ISupportService
{
    private readonly ApplicationDbContext _db;
    public SupportService(ApplicationDbContext db) => _db = db;

    public async Task<TicketDto> CreateTicketAsync(Guid userId, CreateTicketDto dto)
    {
        var ticket = new SupportTicket
        {
            UserId = userId,
            TicketNumber = $"TKT-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..4].ToUpper()}",
            Subject = dto.Subject.Trim(),
            Description = dto.Description.Trim(),
            Category = dto.Category,
            Priority = dto.Priority,
            Status = "Open"
        };
        _db.SupportTickets.Add(ticket);
        await _db.SaveChangesAsync();
        return Map(ticket);
    }

    public async Task<List<TicketDto>> GetMyTicketsAsync(Guid userId) =>
        await _db.SupportTickets
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new TicketDto
            {
                Id = t.Id,
                TicketNumber = t.TicketNumber,
                Subject = t.Subject,
                Description = t.Description,
                Category = t.Category,
                Status = t.Status,
                Priority = t.Priority,
                CreatedAt = t.CreatedAt
            }).ToListAsync();

    private static TicketDto Map(SupportTicket t) => new()
    {
        Id = t.Id,
        TicketNumber = t.TicketNumber,
        Subject = t.Subject,
        Description = t.Description,
        Category = t.Category,
        Status = t.Status,
        Priority = t.Priority,
        CreatedAt = t.CreatedAt
    };
}
