using Microsoft.AspNetCore.Mvc;
using Medflix.API.Providers;
using Medflix.API.Models.Dtos;
using Microsoft.AspNetCore.Authorization;
using System.Net;
using System.ComponentModel.DataAnnotations;

namespace Medflix.API.Controllers;

[ApiController]
[Route("movies")]
public class MoviesController : ControllerBase
{
    private readonly ISearchersProvider _searchers;
    private readonly IRecommandationsProvider _recommandations;
    private readonly IWatchedMediaProvider _watched;
    private readonly IBookmarkedMediaProvider _bookmarked;

    public MoviesController(
        ISearchersProvider searchers,
        IRecommandationsProvider recommandations,
        IWatchedMediaProvider watched,
        IBookmarkedMediaProvider bookmarked)
    {
        _searchers = searchers;
        _recommandations = recommandations;
        _watched = watched;
        _bookmarked = bookmarked;
    }

    [HttpGet("genres")]
    public async Task<IEnumerable<Genre>> GetGenres() =>
        await _searchers.MovieSearcher.GetMovieGenresAsync();

    [HttpGet("platforms")]
    public async Task<IEnumerable<Platform>> GetPlatforms() =>
        await _searchers.MovieSearcher.GetMoviePlatformsAsync();

    [HttpGet("popular")]
    public async Task<IEnumerable<LiteContentDto>> GetPopular() =>
        (IEnumerable<LiteContentDto>)await _searchers.MovieSearcher.GetPopularMoviesAsync();

    [HttpGet("mediasoftoday")]
    public async Task<IEnumerable<LiteContentDto>> GetToday() =>
        await _searchers.MovieSearcher.GetMoviesOfTodayAsync();

    [HttpGet("netflix")]
    public async Task<IEnumerable<LiteContentDto>> Netflix() =>
        await _searchers.MovieSearcher.GetPopularNetflixMoviesAsync();

    [HttpGet("disneyplus")]
    public async Task<IEnumerable<LiteContentDto>> Disney() =>
        await _searchers.MovieSearcher.GetPopularDisneyPlusMoviesAsync();

    [HttpGet("amazonprime")]
    public async Task<IEnumerable<LiteContentDto>> Prime() =>
        await _searchers.MovieSearcher.GetPopularAmazonPrimeMoviesAsync();

    [HttpGet("appletv")]
    public async Task<IEnumerable<LiteContentDto>> Apple() =>
        await _searchers.MovieSearcher.GetPopularAppleTvMoviesAsync();

    [HttpGet("platform/{platformId}/{page}")]
    public async Task<IEnumerable<LiteContentDto>> Platform(int platformId, int page) =>
        await _searchers.MovieSearcher.GetMoviesByPlatformAsync(platformId, page);

    [HttpGet("genre/{genreId}/{page}")]
    public async Task<IEnumerable<LiteContentDto>> Genre(int genreId, int page) =>
        await _searchers.MovieSearcher.GetMoviesByGenreAsync(genreId, page);

    [HttpGet("search")]
    public async Task<IEnumerable<LiteContentDto>> Search([FromQuery(Name = "t")] string query) =>
        (IEnumerable<LiteContentDto>)await _searchers.MovieSearcher.SearchMoviesAsync(query);

    [HttpGet("details/{id}")]
    public async Task<ActionResult<ContentDto>> GetMovieDetails(string id)
    {
        var result = await _searchers.MovieSearcher.GetMovieDetailsAsync(id);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpGet("recommandations")]
    public async Task<IEnumerable<LiteContentDto>> Recommandations() =>
        await _recommandations.GetMoviesRecommandationsAsync();

    [HttpGet("similar/{id}")]
    public async Task<IEnumerable<LiteContentDto>> Similar(string id) =>
        (IEnumerable<LiteContentDto>)await _searchers.MovieSearcher.GetSimilarMoviesAsync(id);

    // Watched media
    [HttpGet("watchedmedia")]
    public async Task<IEnumerable<WatchedMediaDto>> GetWatched() =>
        await _watched.GetWatchedMoviesAsync();

    [HttpPut("watchedmedia")]
    public async Task<IActionResult> SaveWatched([FromBody] WatchedMediaDto watchedDto)
    {
        await _watched.SaveWatchedMovieAsync(watchedDto);
        return Ok();
    }

    // Bookmarks
    [HttpGet("bookmarks")]
    public async Task<IEnumerable<LiteContentDto>> Bookmarks() =>
        await _bookmarked.GetBookmarkedMoviesAsync();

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
    public async Task<IActionResult> BookmarkExists([FromQuery(Name = "id")] string movieId)
    {
        var exists = await _bookmarked.MovieBookmarkExistsAsync(movieId);
        return Ok(exists);
    }
}
