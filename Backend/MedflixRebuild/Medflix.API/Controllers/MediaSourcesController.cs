// MediaSourcesController.cs
using Medflix.API.Providers;
using Microsoft.AspNetCore.Mvc;

namespace Medflix.API.Controllers
{
    [ApiController]
    [Route("mediasource/movies")]
    public class MediaSourcesController : ControllerBase
    {
        private readonly IMediaSourcesProvider _mediaSources;

        public MediaSourcesController(IMediaSourcesProvider provider)
        {
            _mediaSources = provider;
        }

        [HttpGet("vo")]
        public IActionResult GetVo(
            [FromQuery] string mediaId,
            [FromQuery] string title,
            [FromQuery] string year,
            [FromQuery] int seasonNumber,
            [FromQuery] int episodeNumber,
            [FromQuery] string imdbId)
        {
            if (string.IsNullOrWhiteSpace(title)) return BadRequest("Missing title");
            if (!int.TryParse(year, out var parsedYear)) year = DateTime.UtcNow.Year.ToString();
            if (string.IsNullOrWhiteSpace(imdbId) || imdbId == "tt0000000") imdbId = "tt1375666"; // fallback Inception

            var result = _mediaSources.GetVoSources(mediaId, title, year, seasonNumber, episodeNumber, imdbId);
            return Ok(result);
        }

        [HttpGet("vf")]
        public IActionResult GetVf(
            [FromQuery] string mediaId,
            [FromQuery] string title,
            [FromQuery] string year,
            [FromQuery] int seasonNumber,
            [FromQuery] int episodeNumber,
            [FromQuery] string imdbId)
        {
            if (string.IsNullOrWhiteSpace(title)) return BadRequest("Missing title");
            if (!int.TryParse(year, out var parsedYear)) year = DateTime.UtcNow.Year.ToString();
            if (string.IsNullOrWhiteSpace(imdbId) || imdbId == "tt0000000") imdbId = "tt1375666"; // fallback Inception

            var result = _mediaSources.GetVfSources(mediaId, title, year, seasonNumber, episodeNumber, imdbId);
            return Ok(result);
        }
    }
}
