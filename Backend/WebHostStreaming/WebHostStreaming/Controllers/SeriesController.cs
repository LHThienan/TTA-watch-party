using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using MoviesAPI.Services.Content.Dtos;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System;
using WebHostStreaming.Models;
using WebHostStreaming.Providers;

namespace Medflix.API.Controllers
{
    [ApiController]
    [Route("api/series")]
    public class SeriesController : ControllerBase
    {
        private readonly ISearchersProvider _searchers;
        private readonly IRecommandationsProvider _recommandations;
        private readonly IWatchedMediaProvider _watched;
        private readonly IBookmarkedMediaProvider _bookmarked;
        private readonly ILogger<SeriesController> _logger;

        public SeriesController(
            ISearchersProvider searchers,
            IRecommandationsProvider recommandations,
            IWatchedMediaProvider watched,
            IBookmarkedMediaProvider bookmarked,
            ILogger<SeriesController> logger)
        {
            _searchers = searchers;
            _recommandations = recommandations;
            _watched = watched;
            _bookmarked = bookmarked;
            _logger = logger;
        }

        [HttpGet("genres")]
        public async Task<ActionResult<IEnumerable<Genre>>> GetSeriesGenres()
            => Ok(await _searchers.SeriesSearcher.GetSerieGenresAsync());

        [HttpGet("platforms")]
        public async Task<ActionResult<IEnumerable<Platform>>> GetSeriesPlatforms()
            => Ok(await _searchers.SeriesSearcher.GetSeriePlatformsAsync());

        [HttpGet("mediasoftoday")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> GetSeriesOfToday()
            => Ok((await _searchers.SeriesSearcher.GetSeriesOfTodayAsync())
                     .Where(m => !string.IsNullOrEmpty(m.LogoImageUrl))
                     .Take(5));

        [HttpGet("netflix")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Netflix()
            => Ok(await _searchers.SeriesSearcher.GetPopularNetflixSeriesAsync());

        [HttpGet("disneyplus")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Disney()
            => Ok(await _searchers.SeriesSearcher.GetPopularDisneyPlusSeriesAsync());

        [HttpGet("amazonprime")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Prime()
            => Ok(await _searchers.SeriesSearcher.GetPopularAmazonPrimeSeriesAsync());

        [HttpGet("appletv")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Apple()
            => Ok(await _searchers.SeriesSearcher.GetPopularAppleTvSeriesAsync());

        [HttpGet("popular")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Popular()
            => Ok(await _searchers.SeriesSearcher.GetPopularSeriesAsync());

        [HttpGet("genre/{genreId}/{page}")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> ByGenre(int genreId, int page)
            => Ok(await _searchers.SeriesSearcher.GetSeriesByGenreAsync(genreId, page));

        [HttpGet("platform/{platformId}/{page}")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> ByPlatform(int platformId, int page)
            => Ok(await _searchers.SeriesSearcher.GetSeriesByPlatformAsync(platformId, page));

        [HttpGet("search")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Search([FromQuery(Name = "t")] string text)
            => Ok(await _searchers.SeriesSearcher.SearchSeriesAsync(text));

        [HttpGet("details/{id}")]
        public async Task<ActionResult<ContentDto>> Details(string id)
        {
            var dto = await _searchers.SeriesSearcher.GetSerieDetailsAsync(id);
            if (dto == null) return NotFound();
            return Ok(dto);
        }

        [HttpGet("recommandations")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Recommandations()
            => Ok(await _recommandations.GetSeriesRecommandationsAsync());

        [HttpGet("similar/{id}")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Similar(string id)
        {
            try
            {
                var list = await _searchers.SeriesSearcher.GetSimilarSeriesAsync(id);
                return Ok(list ?? new LiteContentDto[0]);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Lỗi khi lấy similar series với id={SeriesId}", id);
                return Ok(new LiteContentDto[0]);
            }
        }

        // Watched
        [HttpGet("watchedmedia")]
        public async Task<ActionResult<IEnumerable<WatchedMediaDto>>> GetWatched()
            => Ok(await _watched.GetWatchedSeriesAsync());

        [HttpPut("watchedmedia")]
        public async Task<IActionResult> SaveWatched([FromBody] WatchedMediaDto dto)
        {
            await _watched.SaveWatchedSerieAsync(dto);
            return Ok();
        }

        // Bookmarks
        [HttpGet("bookmarks")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Bookmarks()
            => Ok(await _bookmarked.GetBookmarkedSeriesAsync());

        [HttpPut("bookmarks")]
        public async Task<IActionResult> AddBookmark([FromBody] LiteContentDto dto)
        {
            await _bookmarked.SaveSerieBookmarkAsync(dto);
            return Ok();
        }

        [HttpDelete("bookmarks")]
        public async Task<IActionResult> DeleteBookmark([FromQuery(Name = "id")] string serieId)
        {
            await _bookmarked.DeleteSerieBookmarkAsync(serieId);
            return Ok();
        }

        [HttpGet("bookmarks/exists")]
        public async Task<ActionResult<bool>> BookmarkExists([FromQuery(Name = "id")] string serieId)
            => Ok(await _bookmarked.SerieBookmarkExistsAsync(serieId));

        // Episodes
        [HttpGet("episodes/{serieId}/{seasonNumber}")]
        public async Task<ActionResult<IEnumerable<EpisodeDto>>> Episodes(string serieId, int seasonNumber)
            => Ok(await _searchers.SeriesSearcher.GetEpisodes(serieId, seasonNumber));
    }
}
