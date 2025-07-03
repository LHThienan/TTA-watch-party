using System.Collections.Generic;
using System.Threading.Tasks;
using WebHostStreaming.Models;

namespace WebHostStreaming.Services
{
    public interface IWatchHistoryProvider
    {
        Task<IEnumerable<WatchedMediaDto>> GetAllAsync();
        Task<IEnumerable<WatchedMediaDto>> GetByMediaAndSeasonAsync(string mediaId, int seasonNumber);
        Task<WatchedMediaDto?> GetLastAsync(string mediaId);
        Task SaveAsync(WatchedMediaDto dto);
        Task RemoveAsync(string mediaId);
        Task ClearAllAsync();
    }
}
