using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using MoviesAPI.Services.Content.Dtos;
using MoviesAPI.Services.Torrent.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;
using System;
using WebHostStreaming.Models;
using WebHostStreaming.Providers;
using Microsoft.Extensions.Caching.Distributed;

namespace Medflix.API.Controllers
{
    [ApiController]
    [Route("api/movies")]
    public class MoviesController : ControllerBase
    {
        private readonly ISearchersProvider _searchers;
        private readonly IRecommandationsProvider _recommandations;
        private readonly IWatchedMediaProvider _watched;
        private readonly IBookmarkedMediaProvider _bookmarked;
        private readonly ILogger<MoviesController> _logger;
        private readonly IDistributedCache _cache;

        public MoviesController(
            ISearchersProvider searchers,
            IRecommandationsProvider recommandations,
            IWatchedMediaProvider watched,
            IBookmarkedMediaProvider bookmarked,
            ILogger<MoviesController> logger,
            IDistributedCache cache)
        {
            _searchers = searchers;
            _recommandations = recommandations;
            _watched = watched;
            _bookmarked = bookmarked;
            _logger = logger;
            _cache = cache;
        }


        [HttpGet("cache/{id}")]
        public async Task<ActionResult<ContentDto>> GetMovieWithCache(string id)
        {
            var cacheKey = $"movie_{id}";
            ContentDto dto;

            // Thử lấy từ Redis
            var cachedData = await _cache.GetStringAsync(cacheKey);
            if (!string.IsNullOrEmpty(cachedData))
            {
                _logger.LogInformation("Hit cache for movie {MovieId}", id);
                dto = System.Text.Json.JsonSerializer.Deserialize<ContentDto>(cachedData);
                return Ok(new { source = "redis", data = dto });
            }

            // Nếu không có cache -> gọi API gốc
            dto = await _searchers.MovieSearcher.GetMovieDetailsAsync(id);
            if (dto == null) return NotFound();

            // Lưu vào cache 5 phút
            var options = new DistributedCacheEntryOptions()
                .SetAbsoluteExpiration(TimeSpan.FromMinutes(5));
            await _cache.SetStringAsync(cacheKey, System.Text.Json.JsonSerializer.Serialize(dto), options);

            _logger.LogInformation("Saved movie {MovieId} into cache", id);
            return Ok(new { source = "api", data = dto });
        }


        [HttpGet("genres")]
        public async Task<ActionResult<IEnumerable<Genre>>> GetGenres()
            => Ok(await _searchers.MovieSearcher.GetMovieGenresAsync());

        [HttpGet("platforms")]
        public async Task<ActionResult<IEnumerable<Platform>>> GetPlatforms()
            => Ok(await _searchers.MovieSearcher.GetMoviePlatformsAsync());

        [HttpGet("popular")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> GetPopular()
            => Ok(await _searchers.MovieSearcher.GetPopularMoviesAsync());

        [HttpGet("mediasoftoday")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> GetToday()
            => Ok(await _searchers.MovieSearcher.GetMoviesOfTodayAsync());

        [HttpGet("netflix")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Netflix()
            => Ok(await _searchers.MovieSearcher.GetPopularNetflixMoviesAsync());

        [HttpGet("disneyplus")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Disney()
            => Ok(await _searchers.MovieSearcher.GetPopularDisneyPlusMoviesAsync());

        [HttpGet("amazonprime")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Prime()
            => Ok(await _searchers.MovieSearcher.GetPopularAmazonPrimeMoviesAsync());

        [HttpGet("appletv")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Apple()
            => Ok(await _searchers.MovieSearcher.GetPopularAppleTvMoviesAsync());

        [HttpGet("platform/{platformId}/{page}")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Platform(int platformId, int page)
            => Ok(await _searchers.MovieSearcher.GetMoviesByPlatformAsync(platformId, page));

        [HttpGet("genre/{genreId}/{page}")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Genre(int genreId, int page)
            => Ok(await _searchers.MovieSearcher.GetMoviesByGenreAsync(genreId, page));

        [HttpGet("search")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Search([FromQuery(Name = "t")] string query)
            => Ok(await _searchers.MovieSearcher.SearchMoviesAsync(query));

        [HttpGet("details/{id}")]
        public async Task<ActionResult<ContentDto>> GetMovieDetails(string id)
        {
            var dto = await _searchers.MovieSearcher.GetMovieDetailsAsync(id);
            if (dto == null) return NotFound();
            return Ok(dto);
        }

        [HttpGet("recommandations")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Recommandations()
            => Ok(await _recommandations.GetMoviesRecommandationsAsync());

        [HttpGet("similar/{id}")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Similar(string id)
        {
            try
            {
                var list = await _searchers.MovieSearcher.GetSimilarMoviesAsync(id);
                return Ok(list ?? new LiteContentDto[0]);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Lỗi khi lấy similar movies với id={MovieId}", id);
                return Ok(new LiteContentDto[0]);
            }
        }

        // Watched
        [HttpGet("watchedmedia")]
        public async Task<ActionResult<IEnumerable<WatchedMediaDto>>> GetWatched()
            => Ok(await _watched.GetWatchedMoviesAsync());

        [HttpPut("watchedmedia")]
        public async Task<IActionResult> SaveWatched([FromBody] WatchedMediaDto watchedDto)
        {
            await _watched.SaveWatchedMovieAsync(watchedDto);
            return Ok();
        }

        // Bookmarks
        [HttpGet("bookmarks")]
        public async Task<ActionResult<IEnumerable<LiteContentDto>>> Bookmarks()
            => Ok(await _bookmarked.GetBookmarkedMoviesAsync());

        [HttpPut("bookmarks")]
        public async Task<IActionResult> AddBookmark([FromBody] LiteContentDto movie)
        {
            await _bookmarked.SaveMovieBookmarkAsync(movie);
            return Ok();
        }

        [HttpDelete("bookmarks")]
        public async Task<IActionResult> DeleteBookmark([FromQuery(Name = "id")] string movieId)
        {
            await _bookmarked.DeleteMovieBookmarkAsync(movieId);
            return Ok();
        }

        [HttpGet("bookmarks/exists")]
        public async Task<ActionResult<bool>> BookmarkExists([FromQuery(Name = "id")] string movieId)
            => Ok(await _bookmarked.MovieBookmarkExistsAsync(movieId));
    }
}
