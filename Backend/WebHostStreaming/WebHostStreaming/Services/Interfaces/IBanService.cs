using System;
using System.Threading.Tasks;

namespace Medflix.API.Services.Interfaces
{
    public interface IBanService
    {
        Task BanUserAsync(string userId, string reason, DateTime? expiresAt);
        Task UnbanUserAsync(string userId);
        Task<bool> IsBannedAsync(string userId);
    }
}
