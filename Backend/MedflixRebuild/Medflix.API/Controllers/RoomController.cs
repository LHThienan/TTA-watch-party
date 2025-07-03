using Medflix.API.Data;
using Medflix.API.Models;
using Medflix.API.Models.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Medflix.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RoomController : ControllerBase
    {
        private readonly AppDbContext _context;

        public RoomController(AppDbContext context)
            => _context = context;

        [HttpPost("create")]
        [Authorize]
        public async Task<IActionResult> CreateRoom([FromBody] CreateRoomDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.VideoUrl))
                return BadRequest("videoUrl is required.");

            // Lấy thẳng chuỗi userId từ claim
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var room = new Room
            {
                Code = Guid.NewGuid().ToString("N").Substring(0, 6).ToUpper(),
                HostId = userId,            // <-- vẫn là string
                VideoUrl = dto.VideoUrl
            };

            _context.Rooms.Add(room);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                room.Code,
                room.VideoUrl
            });
        }
        [HttpGet("{code}/participants")]
        [Authorize]
        public async Task<IActionResult> GetParticipants(string code)
        {
            // gồm luôn navigation Participants
            var room = await _context.Rooms
                                     .Include(r => r.Participants)
                                     .SingleOrDefaultAsync(r => r.Code == code);
            if (room == null) return NotFound();

            // trả về chỉ id + username
            var result = room.Participants
                             .Select(u => new {
                                 u.Id,
                                 u.Username
                             });
            return Ok(result);
        }
    }
}
