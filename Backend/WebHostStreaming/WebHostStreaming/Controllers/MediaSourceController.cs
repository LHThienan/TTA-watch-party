// MediaSourceController.cs
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using MoviesAPI.Extensions;
using MoviesAPI.Services.Torrent.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using WebHostStreaming.Models;
using WebHostStreaming.Providers;
using WebHostStreaming.Providers.AvailableVideosListProvider;

namespace WebHostStreaming.Controllers
{
    [ApiController]
    [Route("api/mediasource")]
    public class MediaSourceController : ControllerBase
    {
        private readonly ISearchersProvider _searchersProvider;
        private readonly IAvailableVideosListProvider _availableVideosListProvider;
        private readonly ILogger<MediaSourceController> _logger;

        public MediaSourceController(
            ISearchersProvider searchersProvider,
            IAvailableVideosListProvider availableVideosListProvider,
            ILogger<MediaSourceController> logger)
        {
            _searchersProvider = searchersProvider;
            _availableVideosListProvider = availableVideosListProvider;
            _logger = logger;
        }

        // GET /api/mediasource/movies/vf?mediaId=xxx&title=yyy&year=zzzz
        [HttpGet("movies/vf")]
        public async Task<ActionResult<IEnumerable<MediaSource>>> SearchVfMovieSources(
            [FromQuery] string mediaId,
            [FromQuery] string title,
            [FromQuery] int year)
        {
            try
            {
                var frenchTitle = await _searchersProvider.MovieSearcher.GetMovieFrenchTitleAsync(mediaId)
                                   ?? title;

                var videoPath = _availableVideosListProvider.GetVfMovieSource(title, frenchTitle, year);
                if (!string.IsNullOrEmpty(videoPath))
                    return Ok(ToMediaSources(videoPath));

                var torrents = await _searchersProvider.TorrentSearchManager
                                     .SearchVfTorrentsMovieAsync(frenchTitle, year);
                return Ok(ToMediaSources(torrents));
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Lỗi khi lấy VF movie sources cho {mediaId}", mediaId);
                return Ok(Array.Empty<MediaSource>());
            }
        }

        // GET /api/mediasource/movies/vo?title=yyy&year=zzzz
        [HttpGet("movies/vo")]
        public async Task<ActionResult<IEnumerable<MediaSource>>> SearchVoMovieSources(
            [FromQuery] string title,
            [FromQuery] int year)
        {
            try
            {
                var videoPath = _availableVideosListProvider.GetVoMovieSource(title, year);
                if (!string.IsNullOrEmpty(videoPath))
                    return Ok(ToMediaSources(videoPath));

                var torrents = await _searchersProvider.TorrentSearchManager
                                     .SearchVoTorrentsMovieAsync(title, year);
                return Ok(ToMediaSources(torrents));
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Lỗi khi lấy VO movie sources cho {title}", title);
                return Ok(Array.Empty<MediaSource>());
            }
        }

        // GET /api/mediasource/series/vf?mediaId=xxx&title=yyy&seasonNumber=1&episodeNumber=2
        [HttpGet("series/vf")]
        public async Task<ActionResult<IEnumerable<MediaSource>>> SearchVfSeriesSources(
            [FromQuery] string mediaId,
            [FromQuery] string title,
            [FromQuery] int seasonNumber,
            [FromQuery] int episodeNumber)
        {
            try
            {
                var frenchTitle = await _searchersProvider.SeriesSearcher.GetSerieFrenchTitleAsync(mediaId)
                                   ?? title;

                var videoPath = _availableVideosListProvider.GetVfSerieSource(
                    title, frenchTitle, seasonNumber, episodeNumber);
                if (!string.IsNullOrEmpty(videoPath))
                    return Ok(ToMediaSources(videoPath));

                var torrents = await _searchersProvider.TorrentSearchManager
                                     .SearchVfTorrentsSerieAsync(frenchTitle, seasonNumber, episodeNumber);
                return Ok(ToMediaSources(torrents));
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Lỗi khi lấy VF series sources cho {mediaId}", mediaId);
                return Ok(Array.Empty<MediaSource>());
            }
        }

        // GET /api/mediasource/series/vo?imdbId=tt123&title=yyy&seasonNumber=1&episodeNumber=2
        [HttpGet("series/vo")]
        public async Task<ActionResult<IEnumerable<MediaSource>>> SearchVoSeriesSources(
            [FromQuery] string imdbId,
            [FromQuery] string title,
            [FromQuery] int seasonNumber,
            [FromQuery] int episodeNumber)
        {
            try
            {
                var videoPath = _availableVideosListProvider.GetVoSerieSource(
                    title, seasonNumber, episodeNumber);
                if (!string.IsNullOrEmpty(videoPath))
                    return Ok(ToMediaSources(videoPath));

                var torrents = await _searchersProvider.TorrentSearchManager
                                     .SearchVoTorrentsSerieAsync(title, seasonNumber, episodeNumber);
                return Ok(ToMediaSources(torrents));
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Lỗi khi lấy VO series sources cho {imdbId}", imdbId);
                return Ok(Array.Empty<MediaSource>());
            }
        }

        // helper convert torrent list → MediaSource
        private IEnumerable<MediaSource> ToMediaSources(IEnumerable<MediaTorrent> torrents)
        {
            return (torrents ?? Enumerable.Empty<MediaTorrent>())
                .Select(t => new MediaSource
                {
                    Quality = t.Quality,
                    TorrentUrl = t.DownloadUrl
                });
        }

        // helper convert single file path → MediaSource
        private IEnumerable<MediaSource> ToMediaSources(string videoPath)
        {
            return new[]
            {
                new MediaSource
                {
                    Quality  = videoPath.GetVideoQuality(),
                    FilePath = videoPath
                }
            };
        }
    }
}