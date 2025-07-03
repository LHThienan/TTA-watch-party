using Medflix.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace Medflix.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ChatController : ControllerBase
    {
        private readonly IChatService _chat;
        public ChatController(IChatService chat) => _chat = chat;

        [HttpGet("{partyId}")]
        public async Task<IActionResult> Get(Guid partyId)
            => Ok(await _chat.GetMessagesAsync(partyId));

        [HttpPost("{partyId}")]
        public async Task<IActionResult> Post(Guid partyId, [FromBody] ChatDto dto)
        {
            var uid = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
            var msg = await _chat.SaveMessageAsync(partyId, uid, dto.Content);
            return Created($"/api/chat/{partyId}", msg);
        }
    }

    public record ChatDto(string Content);
}
