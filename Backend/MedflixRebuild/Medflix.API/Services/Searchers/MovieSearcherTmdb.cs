using System;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using System.Collections.Generic;
using Medflix.API.Models.Dtos;
using Medflix.API.Services.Search;

namespace Medflix.API.Services.Searchers
{
    public class MovieSearcherTmdb : IMovieSearcher
    {
        private readonly HttpClient _http;
        private readonly string _apiKey = "fc17e2d7d7387a235a48bc4541cfd591";
        private readonly string _base = "https://api.themoviedb.org/3";

        public MovieSearcherTmdb(HttpClient http)
        {
            _http = http;
        }

        // 1) Sinh URL TMDB hoặc placeholder nếu path == null/empty
        private string ImageUrl(string path, string fallbackText, string size) =>
        string.IsNullOrEmpty(path)
          ? $"https://placehold.co/{size}?text={Uri.EscapeDataString(fallbackText)}"
          : $"https://image.tmdb.org/t/p/{size}{path}";

        // 2) Kiểm HEAD request xem URL có tồn tại không
        private async Task<bool> UrlExistsAsync(string url)
        {
            using var req = new HttpRequestMessage(HttpMethod.Head, url);
            using var resp = await _http.SendAsync(req);
            return resp.IsSuccessStatusCode;
        }

        // 3) Lấy URL backdrop ưu tiên size w{width}, fallback original
        private async Task<string> GetBackdropUrlAsync(string path, int width = 1280, int height = 720)
        {
            if (string.IsNullOrEmpty(path))
                return $"https://placehold.co/{width}x{height}?text=No%20Backdrop";

            var trimmed = path.TrimStart('/');
            var mid = $"https://image.tmdb.org/t/p/w{width}/{trimmed}";
            if (await UrlExistsAsync(mid))
                return mid;

            // fallback original
            return $"https://image.tmdb.org/t/p/original/{trimmed}";
        }
        public async Task<IEnumerable<Genre>> GetMovieGenresAsync()
        {
            var resp = await _http.GetFromJsonAsync<GenreResponse>(
                $"{_base}/genre/movie/list?api_key={_apiKey}&language=en-US");
            return resp?.Genres.Select(g => new Genre { Id = g.Id, Name = g.Name })
                   ?? Enumerable.Empty<Genre>();
        }

        public Task<IEnumerable<Platform>> GetMoviePlatformsAsync() =>
            Task.FromResult(new[]
            {
                new Platform { Id = 1, Name = "Netflix" },
                new Platform { Id = 2, Name = "DisneyPlus" },
                new Platform { Id = 3, Name = "AmazonPrime" },
                new Platform { Id = 4, Name = "AppleTV" },
            }.AsEnumerable());

        // Ánh xạ cho các list ngắn
        private LiteContentDto MapToLiteDto(MovieResult m)
        {
            return new LiteContentDto
            {
                Id = m.Id.ToString(),
                Title = m.Title,
                PosterImageUrl = ImageUrl(m.PosterPath, "No Poster", "500x750"), // tương đương w500
                LogoImageUrl = ImageUrl(m.BackdropPath, "No Backdrop", "780x439"), // tương đương w780
                Platform = "Netflix",
                Rating = m.VoteAverage,
                Year = m.ReleaseDate?.Split('-')[0] ?? ""
            };
        }

        public async Task<PagedResult<LiteContentDto>> GetPopularMoviesAsync(int page = 1, int pageSize = 20)
        {
            var url = $"{_base}/movie/popular?api_key={_apiKey}&language=en-US&page={page}";
            var res = await _http.GetFromJsonAsync<MovieListResponse>(url);

            var items = res?.Results.Select(MapToLiteDto) ?? Enumerable.Empty<LiteContentDto>();
            var total = res?.TotalResults ?? items.Count();

            return new PagedResult<LiteContentDto>
            {
                Items = items.Take(pageSize),
                TotalCount = total,
                PageNumber = page,
                PageSize = pageSize
            };
        }

        // Search, Similar tương tự…

        public async Task<ContentDto> GetMovieDetailsAsync(string id)
        {
            // 1) Lấy chi tiết cơ bản
            var m = await _http.GetFromJsonAsync<MovieDetailResponse>(
                $"{_base}/movie/{id}?api_key={_apiKey}&language=en-US");

            // 2) Trailer (nếu có)
            var vr = await _http.GetFromJsonAsync<VideoResponse>(
                $"{_base}/movie/{id}/videos?api_key={_apiKey}&language=en-US");
            var trailer = vr?.Results.FirstOrDefault(x => x.Site == "YouTube" && x.Type == "Trailer")?.Key;

            // 3) Poster URL
            var posterUrl = ImageUrl(m.PosterPath, "No Poster", "500x750");

            // 4) Logo/backdrop nhỏ
            var logoUrl = ImageUrl(m.BackdropPath, "No Backdrop", "780x439");

            // 5) Background full  
            var bgUrl = await GetBackdropUrlAsync(
                !string.IsNullOrEmpty(m.BackdropPath)
                    ? m.BackdropPath
                    : m.PosterPath,
                width: 1280, height: 720);

            return new ContentDto
            {
                Id = m.Id.ToString(),
                Title = m.Title,
                Description = m.Overview,
                PosterImageUrl = posterUrl,
                LogoImageUrl = logoUrl,
                BackgroundImageUrl = bgUrl,
                Platform = "Netflix",
                Genres = m.Genres.Select(g => g.Name).ToList(),
                ReleaseDate = DateTime.TryParse(m.ReleaseDate, out var d) ? d : DateTime.MinValue,
                Year = m.ReleaseDate?.Split('-')[0] ?? "",
                Rating = m.VoteAverage > 0 ? m.VoteAverage : 0,
                YoutubeTrailerUrl = trailer != null
                                     ? $"https://www.youtube.com/embed/{trailer}"
                                     : null,
                ImdbId = !string.IsNullOrWhiteSpace(m.ImdbId)
                                     ? m.ImdbId
                                     : "Unknown"
            };
        }

        // -- Các helper DTOs và Response models
        // ***** BỔ SUNG PHẦN THIẾU *****
        // 1) SearchMoviesAsync
        public async Task<PagedResult<LiteContentDto>> SearchMoviesAsync(string text, int page = 1, int pageSize = 20)
        {
            var url = $"{_base}/search/movie?api_key={_apiKey}&query={Uri.EscapeDataString(text)}&page={page}";
            var result = await _http.GetFromJsonAsync<MovieListResponse>(url);
            var items = result?.Results.Select(MapToLiteDto) ?? Enumerable.Empty<LiteContentDto>();
            var total = result?.TotalResults ?? 0;
            return new PagedResult<LiteContentDto>
            {
                Items = items.Take(pageSize),
                TotalCount = total,
                PageNumber = page,
                PageSize = pageSize
            };
        }

        // 2) GetSimilarMoviesAsync
        public async Task<PagedResult<LiteContentDto>> GetSimilarMoviesAsync(string id, int page = 1, int pageSize = 20)
        {
            var url = $"{_base}/movie/{id}/similar?api_key={_apiKey}&page={page}";
            var result = await _http.GetFromJsonAsync<MovieListResponse>(url);
            var items = result?.Results.Select(MapToLiteDto) ?? Enumerable.Empty<LiteContentDto>();
            var total = result?.TotalResults ?? 0;
            return new PagedResult<LiteContentDto>
            {
                Items = items.Take(pageSize),
                TotalCount = total,
                PageNumber = page,
                PageSize = pageSize
            };
        }

        // COMPACT IMPLEMENTATIONS FOR THE OTHER INTERFACE MEMBERS

        public async Task<IEnumerable<LiteContentDto>> GetPopularNetflixMoviesAsync()
            => (await GetPopularMoviesAsync()).Items;

        public async Task<IEnumerable<LiteContentDto>> GetPopularDisneyPlusMoviesAsync()
            => (await GetPopularMoviesAsync()).Items;

        public async Task<IEnumerable<LiteContentDto>> GetPopularAmazonPrimeMoviesAsync()
            => (await GetPopularMoviesAsync()).Items;

        public async Task<IEnumerable<LiteContentDto>> GetPopularAppleTvMoviesAsync()
            => (await GetPopularMoviesAsync()).Items;

        // Today’s releases
        public async Task<IEnumerable<LiteContentDto>> GetMoviesOfTodayAsync()
        {
            var today = DateTime.UtcNow.ToString("yyyy-MM-dd");
            var url = $"{_base}/discover/movie?api_key={_apiKey}&primary_release_date.gte={today}&primary_release_date.lte={today}";
            var result = await _http.GetFromJsonAsync<MovieListResponse>(url);
            return result?.Results.Select(MapToLiteDto) ?? Enumerable.Empty<LiteContentDto>();
        }

        // By genre (interface yêu cầu IEnumerable, không PagedResult)
        public async Task<IEnumerable<LiteContentDto>> GetMoviesByGenreAsync(int genreId, int page = 1)
        {
            var url = $"{_base}/discover/movie?api_key={_apiKey}&with_genres={genreId}&language=en-US&page={page}";
            var result = await _http.GetFromJsonAsync<MovieListResponse>(url);
            return result?.Results.Select(MapToLiteDto) ?? Enumerable.Empty<LiteContentDto>();
        }

        // By platform
        public Task<IEnumerable<LiteContentDto>> GetMoviesByPlatformAsync(int platformId, int page = 1)
        {
            // TMDB ko hỗ trợ platform filter, nên bạn map tạm hoặc gọi giống popular
            return GetPopularNetflixMoviesAsync();
        }

        private class GenreResponse
        {
            public List<Genre> Genres { get; set; } = new();
        }

        private class MovieListResponse
        {
            [JsonPropertyName("results")]
            public List<MovieResult> Results { get; set; } = new();
            [JsonPropertyName("total_results")]
            public int TotalResults { get; set; }
            [JsonPropertyName("total_pages")]
            public int TotalPages { get; set; }
        }

        private class VideoResponse
        {
            public List<VideoResult> Results { get; set; } = new();
        }

        private class VideoResult
        {
            public string Key { get; set; }
            public string Site { get; set; }
            public string Type { get; set; }
        }

        public class MovieResult
        {
            public int Id { get; set; }
            public string Title { get; set; } = "";
            public string PosterPath { get; set; } = "";
            public string BackdropPath { get; set; } = "";
            public double VoteAverage { get; set; }
            public string ReleaseDate { get; set; } = "";
        }

        private class MovieDetailResponse : MovieResult
        {
            public string Overview { get; set; } = "";
            public List<Genre> Genres { get; set; } = new();
            public string? ImdbId { get; set; }
        }
    }
}
