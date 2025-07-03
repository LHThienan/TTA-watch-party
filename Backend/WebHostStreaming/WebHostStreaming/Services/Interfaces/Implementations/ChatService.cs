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
    public class ChatService : IChatService
    {
        private readonly MedflixDbContext _ctx;
        private readonly IBanService _ban;
        public ChatService(MedflixDbContext ctx, IBanService ban) { _ctx = ctx; _ban = ban; }

        public async Task<IEnumerable<ChatMessage>> GetMessagesAsync(Guid partyId) =>
            await _ctx.ChatMessages
                .Where(m => m.WatchPartyId == partyId)
                .OrderBy(m => m.SentAt)
                .ToListAsync();

        public async Task<ChatMessage> SaveMessageAsync(Guid partyId, string userId, string content)
        {
            if (await _ban.IsBannedAsync(userId))
                throw new InvalidOperationException("User is banned.");

            var msg = new ChatMessage
            {
                Id = Guid.NewGuid(),
                WatchPartyId = partyId,
                UserId = userId,
                Content = content,
                SentAt = DateTime.UtcNow
            };
            _ctx.ChatMessages.Add(msg);
            await _ctx.SaveChangesAsync();
            return msg;
        }

        public async Task<bool> IsBannedAsync(string userId) =>
            await _ctx.UserBans.AnyAsync(b =>
                b.UserId == userId
                && (b.ExpiresAt == null || b.ExpiresAt > DateTime.UtcNow));
    }
}
