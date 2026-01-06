using Microsoft.Extensions.Caching.Distributed;
using System.Threading.Tasks;

namespace Medflix.API.Services
{
    public class CacheService
    {
        private readonly IDistributedCache _cache;

        public CacheService(IDistributedCache cache)
        {
            _cache = cache;
        }

        public async Task SetCacheAsync(string key, string value)
        {
            await _cache.SetStringAsync(key, value);
        }

        public async Task<string?> GetCacheAsync(string key)
        {
            return await _cache.GetStringAsync(key);
        }
    }
}
