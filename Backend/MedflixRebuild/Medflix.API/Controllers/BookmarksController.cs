// Controllers/BookmarksController.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Medflix.API.Data;
using Medflix.API.Models;

namespace Medflix.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class BookmarksController : ControllerBase
    {
        private readonly AppDbContext _db;

        public BookmarksController(AppDbContext db)
        {
            _db = db;
        }

        // helper lấy userId từ token
        private int GetCurrentUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(idClaim, out var id) ? id : throw new UnauthorizedAccessException();
        }

        // GET api/bookmarks
        [HttpGet]
        public async Task<IEnumerable<Bookmark>> GetAll()
        {
            var userId = GetCurrentUserId();
            return await _db.Bookmarks
                            .Where(b => b.UserId == userId)
                            .ToListAsync();
        }

        // GET api/bookmarks/exists?id={mediaId}
        [HttpGet("exists")]
        public async Task<IActionResult> Exists([FromQuery] string id)
        {
            if (string.IsNullOrWhiteSpace(id)) return BadRequest();
            var userId = GetCurrentUserId();
            var exists = await _db.Bookmarks.AnyAsync(b => b.UserId == userId && b.MediaId == id);
            return Ok(exists);
        }

        // PUT api/bookmarks
        [HttpPut]
        public async Task<IActionResult> Upsert([FromBody] Bookmark dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var userId = GetCurrentUserId();

            // kiểm tra đã có chưa
            var existing = await _db.Bookmarks
                .FirstOrDefaultAsync(b => b.UserId == userId && b.MediaId == dto.MediaId);

            if (existing != null)
            {
                // cập nhật
                existing.Title = dto.Title;
                existing.PosterImageUrl = dto.PosterImageUrl;
                existing.LogoImageUrl = dto.LogoImageUrl;
                existing.Platform = dto.Platform;
                existing.Rating = dto.Rating;
                existing.Year = dto.Year;
                _db.Bookmarks.Update(existing);
            }
            else
            {
                // thêm mới
                dto.UserId = userId;
                _db.Bookmarks.Add(dto);
            }

            await _db.SaveChangesAsync();
            return Ok();
        }

        // DELETE api/bookmarks?id={mediaId}
        [HttpDelete]
        public async Task<IActionResult> Delete([FromQuery] string id)
        {
            if (string.IsNullOrWhiteSpace(id)) return BadRequest();
            var userId = GetCurrentUserId();
            var existing = await _db.Bookmarks
                .FirstOrDefaultAsync(b => b.UserId == userId && b.MediaId == id);
            if (existing != null)
            {
                _db.Bookmarks.Remove(existing);
                await _db.SaveChangesAsync();
            }
            return Ok();
        }
    }
}
