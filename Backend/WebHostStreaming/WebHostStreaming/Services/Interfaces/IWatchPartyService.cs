using Medflix.API.Models;
using System;
using System.Threading.Tasks;

namespace Medflix.API.Services.Interfaces
{
    public interface IWatchPartyService
    {
        Task<WatchParty> CreateAsync(string movieId, string hostUserId);
        Task JoinAsync(Guid id, string userId);
        Task<WatchParty> GetByShortCodeAsync(string shortCode);
        Task JoinByCodeAsync(string shortCode, string userId);
    }
}
