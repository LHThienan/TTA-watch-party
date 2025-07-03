using Medflix.API.Data;
using Medflix.API.Models;
using Medflix.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace Medflix.API.Services.Implementations
{
    public class BanService : IBanService
    {
        private readonly MedflixDbContext _ctx;
        public BanService(MedflixDbContext ctx) => _ctx = ctx;

        public async Task BanUserAsync(string userId, string reason, DateTime? expiresAt)
        {
            _ctx.UserBans.Add(new UserBan
            {
                UserId = userId,
                Reason = reason,
                BannedAt = DateTime.UtcNow,
                ExpiresAt = expiresAt
            });
            await _ctx.SaveChangesAsync();
        }

        public async Task UnbanUserAsync(string userId)
        {
            var bans = await _ctx.UserBans
                .Where(b => b.UserId == userId)
                .ToListAsync();
            _ctx.UserBans.RemoveRange(bans);
            await _ctx.SaveChangesAsync();
        }

        public async Task<bool> IsBannedAsync(string userId) =>
            await _ctx.UserBans.AnyAsync(b =>
                b.UserId == userId
                && (b.ExpiresAt == null || b.ExpiresAt > DateTime.UtcNow));
    }
}
