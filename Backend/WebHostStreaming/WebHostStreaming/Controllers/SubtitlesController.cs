using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading.Tasks;
using WebHostStreaming.Providers;
using MoviesAPI.Services.Subtitles.DTOs;
using MoviesAPI.Services.Subtitles;

namespace WebHostStreaming.Controllers
{
    [ApiController]
    [Route("api/mediasubtitle")]
    public class SubtitleController : ControllerBase
    {
        private readonly ISearchersProvider _searchersProvider;

        public SubtitleController(ISearchersProvider searchersProvider)
        {
            _searchersProvider = searchersProvider;
        }

        // GET /api/mediasubtitle/movies/fr?imdbId=tt123
        [HttpGet("movies/fr")]
        public async Task<IActionResult> GetMovieFrenchSubs([FromQuery] string imdbId)
        {
            var urls = await _searchersProvider
                .SubtitlesSearchManager
                .GetAvailableMovieSubtitlesUrlsAsync(imdbId, SubtitlesLanguage.French);

            // luôn trả về mảng 200 OK, kể cả rỗng
            return Ok(urls ?? new string[0]);
        }

        // GET /api/mediasubtitle/movies/en?imdbId=tt123
        [HttpGet("movies/en")]
        public async Task<IActionResult> GetMovieEnglishSubs([FromQuery] string imdbId)
        {
            var urls = await _searchersProvider
                .SubtitlesSearchManager
                .GetAvailableMovieSubtitlesUrlsAsync(imdbId, SubtitlesLanguage.English);

            return Ok(urls ?? new string[0]);
        }

        // GET /api/mediasubtitle/series/fr?imdbId=tt123&seasonNumber=1&episodeNumber=2
        [HttpGet("series/fr")]
        public async Task<IActionResult> GetSeriesFrenchSubs(
            [FromQuery] string imdbId,
            [FromQuery] int seasonNumber,
            [FromQuery] int episodeNumber)
        {
            var urls = await _searchersProvider
                .SubtitlesSearchManager
                .GetAvailableSerieSubtitlesUrlsAsync(seasonNumber, episodeNumber, imdbId, SubtitlesLanguage.French);

            return Ok(urls ?? new string[0]);
        }

        // GET /api/mediasubtitle/series/en?imdbId=tt123&seasonNumber=1&episodeNumber=2
        [HttpGet("series/en")]
        public async Task<IActionResult> GetSeriesEnglishSubs(
            [FromQuery] string imdbId,
            [FromQuery] int seasonNumber,
            [FromQuery] int episodeNumber)
        {
            var urls = await _searchersProvider
                .SubtitlesSearchManager
                .GetAvailableSerieSubtitlesUrlsAsync(seasonNumber, episodeNumber, imdbId, SubtitlesLanguage.English);

            return Ok(urls ?? new string[0]);
        }
    }
}
