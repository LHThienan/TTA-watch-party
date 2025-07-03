// Providers/SearchersProvider.cs
using Medflix.API.Services;
using Microsoft.Extensions.Options;
using MoviesAPI.Services;
using MoviesAPI.Services.Content;
using MoviesAPI.Services.Subtitles;
using MoviesAPI.Services.Torrent;
using System.IO;
using WebHostStreaming.Helpers;
using WebHostStreaming.Providers;

public class SearchersProvider : ISearchersProvider
{
    public IMovieSearcher MovieSearcher { get; }
    public ISeriesSearcher SeriesSearcher { get; }
    public TorrentSearchManager TorrentSearchManager { get; }
    public SubtitlesSearchManager SubtitlesSearchManager { get; }

    public SearchersProvider(
        IOptions<MoviesApiConfig> moviesApiConfigAccessor
    )
    {
        var tmdbKey = moviesApiConfigAccessor.Value.TmdbApiKey;

        if (!Directory.Exists(AppFolders.SubtitlesFolder))
            Directory.CreateDirectory(AppFolders.SubtitlesFolder);

        SubtitlesSearchManager = MoviesAPIFactory
            .Instance
            .CreateSubstitlesSearchManager(AppFolders.SubtitlesFolder);

        TorrentSearchManager = MoviesAPIFactory
            .Instance
            .CreateTorrentSearchManager();

        MovieSearcher = MoviesAPIFactory.Instance.CreateMovieSearcher(tmdbKey);
        SeriesSearcher = MoviesAPIFactory.Instance.CreateSeriesSearcher(tmdbKey);
    }
}
