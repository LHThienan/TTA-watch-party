using Medflix.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace Medflix.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly IBanService _ban;
        public AdminController(IBanService ban) => _ban = ban;

        [HttpPost("ban")]
        public async Task<IActionResult> Ban([FromBody] BanDto dto)
        {
            await _ban.BanUserAsync(dto.UserId, dto.Reason, dto.ExpiresAt);
            return Ok();
        }

        [HttpPost("unban")]
        public async Task<IActionResult> Unban([FromQuery] string userId)
        {
            await _ban.UnbanUserAsync(userId);
            return Ok();
        }
    }

    public record BanDto(string UserId, string Reason, DateTime? ExpiresAt);
}
