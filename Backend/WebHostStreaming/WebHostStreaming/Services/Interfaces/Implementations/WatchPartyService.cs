using Medflix.API.Data;
using Medflix.API.Models;
using Medflix.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading.Tasks;

namespace Medflix.API.Services.Implementations
{
    public class WatchPartyService : IWatchPartyService
    {
        private readonly MedflixDbContext _ctx;
        public WatchPartyService(MedflixDbContext ctx) => _ctx = ctx;

        public async Task<WatchParty> CreateAsync(string movieId, string hostUserId)
        {
            var party = new WatchParty
            {
                Id = Guid.NewGuid(),
                MovieId = movieId,
                HostUserId = hostUserId
            };
            party.Participants.Add(new WatchPartyUser
            {
                WatchPartyId = party.Id,
                UserId = hostUserId
            });
            _ctx.WatchParties.Add(party);
            await _ctx.SaveChangesAsync();
            return party;
        }

        public async Task JoinAsync(Guid partyId, string userId)
        {
            var exists = await _ctx.WatchPartyUsers
                .AnyAsync(w => w.WatchPartyId == partyId && w.UserId == userId);
            if (!exists)
            {
                _ctx.WatchPartyUsers.Add(new WatchPartyUser
                {
                    WatchPartyId = partyId,
                    UserId = userId
                });
                await _ctx.SaveChangesAsync();
            }
        }
    }
}
