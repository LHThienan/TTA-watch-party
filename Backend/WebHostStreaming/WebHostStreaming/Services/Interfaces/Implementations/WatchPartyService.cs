using Medflix.API.Data;
using Medflix.API.Models;
using Medflix.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Medflix.API.Services.Implementations
{
    public class WatchPartyService : IWatchPartyService
    {
        private readonly MedflixDbContext _db;

        public WatchPartyService(MedflixDbContext db)
        {
            _db = db;
        }

        // Sinh ShortCode ngẫu nhiên
        private string GenerateShortCode(int length = 6)
        {
            const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            var rng = new Random();
            return new string(Enumerable
                .Range(0, length)
                .Select(_ => chars[rng.Next(chars.Length)])
                .ToArray());
        }

        public async Task<WatchParty> CreateAsync(string movieId, string hostUserId)
        {
            var party = new WatchParty
            {
                Id = Guid.NewGuid(),
                MovieId = movieId,
                HostUserId = hostUserId,
                ShortCode = GenerateShortCode(),
                CreatedAt = DateTime.UtcNow
            };
            _db.WatchParties.Add(party);
            await _db.SaveChangesAsync();
            return party;
        }

        public async Task<WatchParty> GetByShortCodeAsync(string shortCode)
        {
            return await _db.WatchParties
                .Include(p => p.Participants)
                .FirstOrDefaultAsync(p => p.ShortCode == shortCode);
        }

        public async Task JoinByCodeAsync(string shortCode, string userId)
        {
            var party = await GetByShortCodeAsync(shortCode);
            if (party == null)
                throw new KeyNotFoundException("Party not found");
            await JoinAsync(party.Id, userId);
        }

        public async Task JoinAsync(Guid id, string userId)
        {
            var exists = await _db.WatchPartyUsers
                .AnyAsync(u => u.WatchPartyId == id && u.UserId == userId);
            if (!exists)
            {
                _db.WatchPartyUsers.Add(new WatchPartyUser
                {
                    WatchPartyId = id,
                    UserId = userId
                });
                await _db.SaveChangesAsync();
            }
        }
    }
}
