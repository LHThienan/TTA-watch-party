// using MoviesAPI.Services.Content.Dtos;
// using WebHostStreaming.Models;
// using WebHostStreaming.Providers;

using MoviesAPI.Services.Content.Dtos;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System;
using WebHostStreaming.Providers;

public class RecommandationsProvider : IRecommandationsProvider
{
    private readonly IWatchedMediaProvider _watchedMediaProvider;
    private readonly ISearchersProvider _searchersProvider;

    public RecommandationsProvider(
        IWatchedMediaProvider watchedMediaProvider,
        ISearchersProvider searchersProvider)
    {
        _watchedMediaProvider = watchedMediaProvider;
        _searchersProvider = searchersProvider;
    }

    public async Task<IEnumerable<LiteContentDto>> GetMoviesRecommandationsAsync()
    {
        var watched = await _watchedMediaProvider.GetWatchedMoviesAsync();
        if (watched == null || !watched.Any())
            return Enumerable.Empty<LiteContentDto>();

        // 1) Lấy chi tiết movie từ TMDB
        var detailTasks = watched
            .Select(w => _searchersProvider.MovieSearcher.GetMovieDetailsAsync(w.MediaId))
            .ToArray();
        // GetMovieDetailsAsync trả về MovieDetailsDto (thừa kế ContentDto)
        var details = (await Task.WhenAll(detailTasks))
            .Where(d => d != null)
            .ToArray();

        if (!details.Any())
            return Enumerable.Empty<LiteContentDto>();

        // 2) Xác định khoảng năm
        var minYear = details.Min(d => d.Year);
        var maxYear = details.Max(d => d.Year);
        var minDate = $"{minYear}-01-01";
        var maxDate = maxYear == DateTime.UtcNow.Year
            ? DateTime.UtcNow.ToString("yyyy-MM-dd")
            : $"{maxYear}-12-31";

        // 3) Lấy top 3 genre gần nhất
        var recentGenres = details
            .OrderBy(d => d.Year)
            .TakeLast(3)
            .SelectMany(d => d.Genres?.Select(g => g.Id) ?? Enumerable.Empty<int>());
        var topGenres = recentGenres
            .GroupBy(id => id)
            .OrderByDescending(g => g.Count())
            .Take(3)
            .Select(g => g.Key.ToString())
            .ToArray();

        // 4) Danh sách đã xem để exclude
        var excludeIds = details.Select(d => d.Id).ToArray();

        // 5) Gọi API recommendation
        return await _searchersProvider.MovieSearcher.GetRecommandationsAsync(
            topGenres,
            minDate,
            maxDate,
            excludeIds
        );
    }

    public async Task<IEnumerable<LiteContentDto>> GetSeriesRecommandationsAsync()
    {
        var watched = await _watchedMediaProvider.GetWatchedSeriesAsync();
        if (watched == null || !watched.Any())
            return Enumerable.Empty<LiteContentDto>();

        var detailTasks = watched
            .Select(w => _searchersProvider.SeriesSearcher.GetSerieDetailsAsync(w.MediaId))
            .ToArray();
        var details = (await Task.WhenAll(detailTasks))
            .Where(d => d != null)
            .ToArray();

        if (!details.Any())
            return Enumerable.Empty<LiteContentDto>();

        var minYear = details.Min(d => d.Year);
        var maxYear = details.Max(d => d.Year);
        var minDate = $"{minYear}-01-01";
        var maxDate = maxYear == DateTime.UtcNow.Year
            ? DateTime.UtcNow.ToString("yyyy-MM-dd")
            : $"{maxYear}-12-31";

        var recentGenres = details
            .OrderBy(d => d.Year)
            .TakeLast(3)
            .SelectMany(d => d.Genres?.Select(g => g.Id) ?? Enumerable.Empty<int>());
        var topGenres = recentGenres
            .GroupBy(id => id)
            .OrderByDescending(g => g.Count())
            .Take(3)
            .Select(g => g.Key.ToString())
            .ToArray();

        var excludeIds = details.Select(d => d.Id).ToArray();

        return await _searchersProvider.SeriesSearcher.GetRecommandationsAsync(
            topGenres,
            minDate,
            maxDate,
            excludeIds
        );
    }
}
