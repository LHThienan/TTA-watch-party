using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using MoviesAPI.Services.Torrent;
using MoviesAPI.Services.Torrent.Dtos;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Threading.Tasks;
using WebHostStreaming.Extensions;
using WebHostStreaming.Models;
using WebHostStreaming.Providers;
using WebHostStreaming.Providers.TorrentContentProvider;
using WebHostStreaming.Torrent;

namespace WebHostStreaming.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TorrentController : ControllerBase
    {
        private readonly TorrentSearchManager _searchManager;
        ITorrentClientProvider torrentClientProvider;
        ITorrentHistoryProvider torrentHistoryProvider;
        public TorrentController(
           TorrentSearchManager searchManager,
           ITorrentClientProvider torrentClientProvider,
           ITorrentHistoryProvider torrentHistoryProvider)
        {
            _searchManager = searchManager;
            this.torrentClientProvider = torrentClientProvider;
            this.torrentHistoryProvider = torrentHistoryProvider;
        }

        [HttpGet("stream/movies")]
        public async Task<IActionResult> GetStream(string base64TorrentUrl)
        {
            var torrentUrl = base64TorrentUrl.DecodeBase64();
            return await StreamData(torrentUrl, new VideoTorrentFileSelector());
        }

        [HttpGet("stream/series")]
        public async Task<IActionResult> GetStream(string base64TorrentUrl, int seasonNumber, int episodeNumber)
        {
            var torrentUrl = base64TorrentUrl.DecodeBase64();
            return await StreamData(torrentUrl, new SerieEpisodeTorrentFileSelector(seasonNumber, episodeNumber));
        }

        [HttpGet("stream/file")]
        public async Task<IActionResult> GetStream(string base64Url, string fileName)
        {
            var torrentUrl = base64Url.DecodeBase64();
            return await StreamData(torrentUrl, new ByNameTorrentFileSelector(fileName));
        }


        [HttpGet("streamdownloadstate")]
        public IActionResult GetStreamDownloadState(string base64TorrentUrl)
        {
            if (string.IsNullOrEmpty(base64TorrentUrl))
                return BadRequest();

            var url = base64TorrentUrl.DecodeBase64();
            var state = torrentClientProvider.GetStreamDownloadingState(url);

            if (state == null)
                return BadRequest();
            else
                return Ok(state);
        }

        [HttpGet("files")]
        public async Task<IActionResult> GetTorrentFiles([FromQuery] string base64TorrentUrl)
        {
            if (string.IsNullOrWhiteSpace(base64TorrentUrl))
                return BadRequest("Missing query parameter: base64TorrentUrl");

            string torrentUrl;
            try
            {
                torrentUrl = base64TorrentUrl.DecodeBase64();
            }
            catch (Exception ex)
            {
                return BadRequest("Invalid Base64 string: " + ex.Message);
            }

            try
            {
                // Lấy IEnumerable<string>
                var files = await torrentClientProvider.GetTorrentFilesAsync(torrentUrl);

                // Chuyển về mảng để dễ dùng Length, và tránh gọi Any() nhiều lần
                var filesArray = files?.ToArray();

                if (filesArray == null || filesArray.Length == 0)
                    return NoContent();

                var dto = new TorrentInfoDto
                {
                    LastOpenedDateTime = DateTime.UtcNow,
                    Link = torrentUrl,
                    Files = filesArray
                };

                await torrentHistoryProvider.SaveTorrentFileHistoryAsync(dto);
                return Ok(dto);
            }
            catch (Exception ex)
            {
                // Log ex…
                return StatusCode(StatusCodes.Status500InternalServerError,
                                  "Server error when fetching torrent files");
            }
        }

        [HttpGet("history")]
        public async Task<IEnumerable<TorrentInfoDto>> GetTorrentFilesHistory()
        {
            var torrentFiles = await torrentHistoryProvider.GetTorrentFilesHistoryAsync();
            return torrentFiles?.OrderByDescending(f => f.LastOpenedDateTime);
        }


        private async Task<IActionResult> StreamData(string torrentUrl, ITorrentFileSelector torrentFileSelector)
        {
            //var userAgent = HttpContext.Request.Headers.SingleOrDefault(h => h.Key == "User-Agent").Value.FirstOrDefault();
            //var clientAppIdientifier = userAgent?.Contains("MEDFLIX_CLIENT");

            //if (!clientAppIdientifier.GetValueOrDefault(false))
            //    return Forbid();

            var stream = await torrentClientProvider.GetTorrentStreamAsync(torrentUrl, torrentFileSelector);

            if (stream == null)
                return NoContent();

            long firstByte = 0;
          
            var range = HttpContext.Request.Headers.SingleOrDefault(h => h.Key == "Range").Value.FirstOrDefault();

            if (range != null && range.StartsWith("bytes="))
            {
                var parts = range.Substring("bytes=".Length).Split(new[] { '-' }, StringSplitOptions.RemoveEmptyEntries);
                if (parts.Length > 0)
                {
                    firstByte = long.Parse(parts[0]);
                }
            }

            stream.Seek(firstByte, SeekOrigin.Begin);

            var contentType = torrentClientProvider.GetContentType(torrentUrl);

            var fileContentResult = File(stream, contentType);
            fileContentResult.EnableRangeProcessing = true;

            return fileContentResult;
        }
        // GET /api/torrent/search/movies?name=...&year=...
        [HttpGet("search/movies")]
        public async Task<IActionResult> SearchMovies(
            [FromQuery] string name,
            [FromQuery] int year)
        {
            var results = await _searchManager.SearchVoTorrentsMovieAsync(name, year);
            if (!results.Any()) return NoContent();
            return Ok(results);
        }

        // GET /api/torrent/search/series?name=...&season=...&episode=...
        [HttpGet("search/series")]
        public async Task<IActionResult> SearchSeries(
            [FromQuery] string name,
            [FromQuery] int season,
            [FromQuery] int episode)
        {
            var results = await _searchManager.SearchVoTorrentsSerieAsync(name, season, episode);
            if (!results.Any()) return NoContent();
            return Ok(results);
        }
    }
}
