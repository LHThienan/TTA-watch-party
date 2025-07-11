// WatchHistoryController.cs
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using WebHostStreaming.Models;
using WebHostStreaming.Services;

namespace WebHostStreaming.Controllers
{
    [ApiController]
    [Route("api/watchhistory")]
    public class WatchHistoryController : ControllerBase
    {
        private readonly IWatchHistoryProvider _watchHistoryProvider;

        public WatchHistoryController(IWatchHistoryProvider watchHistoryProvider)
        {
            _watchHistoryProvider = watchHistoryProvider;
        }

        // GET /api/watchhistory
        [HttpGet]
        public async Task<IActionResult> GetAll()
            => Ok(await _watchHistoryProvider.GetAllAsync());

        // GET /api/watchhistory/last/{mediaId}
        // WatchHistoryController.cs
        [HttpGet("last/{mediaId}")]
        public async Task<IActionResult> GetLast(string mediaId)
        {
            var last = await _watchHistoryProvider.GetLastAsync(mediaId);
            // Trả về 200 OK bất kể có last hay không
            return Ok(last);
        }

        // GET /api/watchhistory/{mediaId}/{seasonNumber}
        [HttpGet("{mediaId}/{seasonNumber}")]
        public async Task<IActionResult> GetBySeason(string mediaId, int seasonNumber)
        {
            var list = await _watchHistoryProvider.GetByMediaAndSeasonAsync(mediaId, seasonNumber);
            return Ok(list);
        }

        // POST /api/watchhistory
        [HttpPost]
        public async Task<IActionResult> Save([FromBody] WatchedMediaDto dto)
        {
            if (dto == null) return BadRequest();
            await _watchHistoryProvider.SaveAsync(dto);
            return Ok();
        }

        // POST /api/watchhistory/remove/{mediaId}
        [HttpPost("remove/{mediaId}")]
        public async Task<IActionResult> Remove(string mediaId)
        {
            await _watchHistoryProvider.RemoveAsync(mediaId);
            return Ok();
        }

        // POST /api/watchhistory/clear
        [HttpPost("clear")]
        public async Task<IActionResult> ClearAll()
        {
            await _watchHistoryProvider.ClearAllAsync();
            return Ok();
        }
    }
}
