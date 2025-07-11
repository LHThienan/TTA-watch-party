using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using WebHostStreaming.Models;
using WebHostStreaming.Services;

namespace WebHostStreaming.Services
{
    public class WatchHistoryProvider : IWatchHistoryProvider
    {
        // Key chính là dto.MediaId (string)
        private readonly ConcurrentDictionary<string, WatchedMediaDto> _store
            = new ConcurrentDictionary<string, WatchedMediaDto>();

        public Task<IEnumerable<WatchedMediaDto>> GetAllAsync()
            => Task.FromResult(_store.Values
                .OrderByDescending(x => x.UpdatedAt)
                .AsEnumerable());

        public Task<WatchedMediaDto?> GetLastAsync(string mediaId)
        {
            _store.TryGetValue(mediaId, out var dto);
            return Task.FromResult(dto);
        }

        public Task SaveAsync(WatchedMediaDto dto)
        {
            dto.UpdatedAt = DateTime.UtcNow;
            _store.AddOrUpdate(
                dto.MediaId,      // dùng chính MediaId string làm key
                dto,
                (key, existing) =>
                {
                    existing.CurrentTime = dto.CurrentTime;
                    existing.TotalDuration = dto.TotalDuration;
                    existing.SeasonNumber = dto.SeasonNumber;
                    existing.EpisodeNumber = dto.EpisodeNumber;
                    existing.VideoSource = dto.VideoSource;
                    existing.UpdatedAt = dto.UpdatedAt;
                    return existing;
                });
            return Task.CompletedTask;
        }

        public Task RemoveAsync(string mediaId)
        {
            _store.TryRemove(mediaId, out _);
            return Task.CompletedTask;
        }

        public Task ClearAllAsync()
        {
            _store.Clear();
            return Task.CompletedTask;
        }

        public Task<IEnumerable<WatchedMediaDto>> GetByMediaAndSeasonAsync(string mediaId, int seasonNumber)
        {
            var list = _store.Values
                .Where(dto =>
                    dto.MediaId == mediaId &&
                    dto.SeasonNumber == seasonNumber);
            return Task.FromResult(list);
        }
    }
}
