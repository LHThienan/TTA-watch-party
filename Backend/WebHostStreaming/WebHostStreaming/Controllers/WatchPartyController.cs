using Medflix.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace WebHostStreaming.Controllers 
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class WatchPartyController : ControllerBase
    {
        private readonly IWatchPartyService _svc;
        public WatchPartyController(IWatchPartyService svc) => _svc = svc;

        // Tạo phòng
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreatePartyDto dto)
        {
            var uid = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var party = await _svc.CreateAsync(dto.MovieId, uid);
            return Created(string.Empty, new { party.Id, party.ShortCode });
        }

        // Join bằng GUID (optional)
        [HttpPost("{id}/join")]
        public async Task<IActionResult> Join(Guid id)
        {
            var uid = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            await _svc.JoinAsync(id, uid);
            return NoContent();
        }

        // Join bằng ShortCode
        [HttpPost("join/{shortCode}")]
        public async Task<IActionResult> JoinByCode(string shortCode)
        {
            var uid = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            await _svc.JoinByCodeAsync(shortCode, uid);
            return NoContent();
        }
    }

    public record CreatePartyDto(string MovieId);
}
