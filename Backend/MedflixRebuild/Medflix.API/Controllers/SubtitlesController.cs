// SubtitlesController.cs
using Medflix.API.Providers;
using Microsoft.AspNetCore.Mvc;

namespace Medflix.API.Controllers
{
    [ApiController]
    [Route("subtitles/movies")]
    public class SubtitlesController : ControllerBase
    {
        private readonly ISubtitlesProvider _subtitlesProvider;

        public SubtitlesController(ISubtitlesProvider provider)
        {
            _subtitlesProvider = provider;
        }

        [HttpGet("{lang}")]
        public IActionResult GetSubtitles(string lang, [FromQuery] string imdbId, [FromQuery] int seasonNumber, [FromQuery] int episodeNumber)
        {
            var result = _subtitlesProvider.GetMovieSubtitles(imdbId, seasonNumber, episodeNumber, lang);
            return Ok(result);
        }
    }
}