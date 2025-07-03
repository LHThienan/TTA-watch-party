// Controllers/BookmarksController.cs
using Microsoft.AspNetCore.Mvc;
using MoviesAPI.Services.Content.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;
using WebHostStreaming.Providers;

namespace WebHostStreaming.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BookmarksController : ControllerBase
    {
        private readonly IBookmarkedMediaProvider _provider;

        public BookmarksController(IBookmarkedMediaProvider provider)
        {
            _provider = provider;
        }

        // GET api/bookmarks?type=movie|series
        [HttpGet]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Get([FromQuery] string type = "movie")
        {
            if (type == "series")
                return Ok(await _provider.GetBookmarkedSeriesAsync());
            return Ok(await _provider.GetBookmarkedMoviesAsync());
        }

        // GET api/bookmarks/check?mediaId=123&type=movie
        [HttpGet("check")]
        public async Task<ActionResult<bool>> Check([FromQuery] string mediaId, [FromQuery] string type = "movie")
        {
            bool exists = type == "series"
                ? await _provider.SerieBookmarkExistsAsync(mediaId)
                : await _provider.MovieBookmarkExistsAsync(mediaId);
            return Ok(exists);
        }

        // POST api/bookmarks
        [HttpPost]
        public async Task<IActionResult> Post([FromBody] LiteContentDto dto, [FromQuery] string type = "movie")
        {
            if (type == "series")
                await _provider.SaveSerieBookmarkAsync(dto);
            else
                await _provider.SaveMovieBookmarkAsync(dto);
            return NoContent();
        }

        // POST api/bookmarks/remove
        [HttpPost("remove")]
        public async Task<IActionResult> Remove([FromBody] LiteContentDto dto, [FromQuery] string type = "movie")
        {
            if (type == "series")
                await _provider.DeleteSerieBookmarkAsync(dto.Id);
            else
                await _provider.DeleteMovieBookmarkAsync(dto.Id);
            return NoContent();
        }
    }
}
