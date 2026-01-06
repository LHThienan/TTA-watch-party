using Microsoft.AspNetCore.Mvc;
using Medflix.API.Services;
using System.Threading.Tasks;

namespace Medflix.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CacheDemoController : ControllerBase
    {
        private readonly CacheService _cache;

        public CacheDemoController(CacheService cache)
        {
            _cache = cache;
        }

        [HttpPost("set")]
        public async Task<IActionResult> Set([FromQuery] string key, [FromQuery] string value)
        {
            await _cache.SetCacheAsync(key, value);
            return Ok(new { Message = $"Saved {key} = {value} into Redis" });
        }

        [HttpGet("get")]
        public async Task<IActionResult> Get([FromQuery] string key)
        {
            var value = await _cache.GetCacheAsync(key);
            return Ok(new { Key = key, Value = value ?? "(null)" });
        }
    }
}
