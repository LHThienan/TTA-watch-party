using Medflix.API.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Medflix.API.Services.Interfaces
{
    public interface IChatService
    {
        Task<IEnumerable<ChatMessage>> GetMessagesAsync(Guid partyId);
        Task<ChatMessage> SaveMessageAsync(Guid partyId, string userId, string content);
        Task<bool> IsBannedAsync(string userId);
    }
}
