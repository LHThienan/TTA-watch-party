//using Medflix.API.Models.Dtos;
//using Medflix.API.Services.Search;

//namespace Medflix.API.Services.Searchers;

//public class MovieSearcher : IMovieSearcher
//{
//    private static readonly List<LiteContentDto> _mockMovies = new()
//    {
//        new LiteContentDto { Id = "1", Title = "The Matrix", PosterImageUrl = "/posters/matrix.jpg", LogoImageUrl = "/logos/matrix.png", Platform = "Netflix" },
//        new LiteContentDto { Id = "2", Title = "Avengers", PosterImageUrl = "/posters/avengers.jpg", LogoImageUrl = "/logos/avengers.png", Platform = "DisneyPlus" },
//        new LiteContentDto { Id = "3", Title = "The Boys", PosterImageUrl = "/posters/theboys.jpg", LogoImageUrl = "/logos/theboys.png", Platform = "AmazonPrime" },
//        new LiteContentDto { Id = "4", Title = "Ted Lasso", PosterImageUrl = "/posters/tedlasso.jpg", LogoImageUrl = "/logos/tedlasso.png", Platform = "AppleTV" }
//    };

//    public Task<PagedResult<LiteContentDto>> GetPopularMoviesAsync(int page = 1, int pageSize = 20)
//    {
//        var total = _mockMovies.Count;
//        var items = _mockMovies
//            .Skip((page - 1) * pageSize)
//            .Take(pageSize)
//            .ToList();

//        return Task.FromResult(new PagedResult<LiteContentDto>
//        {
//            Items = items,
//            TotalCount = total,
//            PageNumber = page,
//            PageSize = pageSize
//        });
//    }

//    public Task<PagedResult<LiteContentDto>> SearchMoviesAsync(string text, int page = 1, int pageSize = 20)
//    {
//        var filtered = _mockMovies
//            .Where(m => m.Title.Contains(text, StringComparison.OrdinalIgnoreCase))
//            .ToList();
//        var total = filtered.Count;
//        var items = filtered.Skip((page - 1) * pageSize)
//                            .Take(pageSize)
//                            .ToList();

//        return Task.FromResult(new PagedResult<LiteContentDto>
//        {
//            Items = items,
//            TotalCount = total,
//            PageNumber = page,
//            PageSize = pageSize
//        });
//    }

//    public Task<PagedResult<LiteContentDto>> GetSimilarMoviesAsync(string id, int page = 1, int pageSize = 20)
//    {
//        var filtered = _mockMovies.Where(m => m.Id != id).ToList();
//        var total = filtered.Count;
//        var items = filtered.Skip((page - 1) * pageSize)
//                            .Take(pageSize)
//                            .ToList();

//        return Task.FromResult(new PagedResult<LiteContentDto>
//        {
//            Items = items,
//            TotalCount = total,
//            PageNumber = page,
//            PageSize = pageSize
//        });
//    }
//    public Task<IEnumerable<LiteContentDto>> GetMoviesByGenreAsync(int genreId, int page = 1)
//        => Task.FromResult(_mockMovies.Where(m => genreId % 2 == 0).AsEnumerable());

//    public Task<IEnumerable<LiteContentDto>> GetMoviesByPlatformAsync(int platformId, int page = 1)
//        => Task.FromResult(_mockMovies.Take(2).AsEnumerable());

//    public Task<IEnumerable<LiteContentDto>> GetPopularNetflixMoviesAsync()
//        => Task.FromResult(_mockMovies.Where(m => m.Platform == "Netflix"));

//    public Task<IEnumerable<LiteContentDto>> GetPopularDisneyPlusMoviesAsync()
//        => Task.FromResult(_mockMovies.Where(m => m.Platform == "DisneyPlus"));

//    public Task<IEnumerable<LiteContentDto>> GetPopularAmazonPrimeMoviesAsync()
//        => Task.FromResult(_mockMovies.Where(m => m.Platform == "AmazonPrime"));

//    public Task<IEnumerable<LiteContentDto>> GetPopularAppleTvMoviesAsync()
//        => Task.FromResult(_mockMovies.Where(m => m.Platform == "AppleTV"));

//    public Task<IEnumerable<LiteContentDto>> GetMoviesOfTodayAsync()
//        => Task.FromResult(_mockMovies.AsEnumerable());


//    public Task<ContentDto> GetMovieDetailsAsync(string id)
//    {
//        var match = _mockMovies.FirstOrDefault(m => m.Id == id);
//        if (match == null) return Task.FromResult<ContentDto>(null!);

//        return Task.FromResult(new ContentDto
//        {
//            Id = match.Id,
//            Title = match.Title,
//            Description = "Mô tả chi tiết về " + match.Title,
//            PosterImageUrl = match.PosterImageUrl,
//            LogoImageUrl = match.LogoImageUrl,
//            Platform = match.Platform,
//            Genres = new List<string> { "Action", "Sci-Fi" },
//            ReleaseDate = new DateTime(1999, 3, 31),
//            YoutubeTrailerUrl = "https://www.youtube.com/embed/tgbNymZ7vqY",
//            ImdbId = "tt0133093", // để FE fetch phụ đề/source
//        });
//    }

//    public Task<IEnumerable<Genre>> GetMovieGenresAsync() => Task.FromResult(new List<Genre>
//    {
//        new Genre { Id = 1, Name = "Action" },
//        new Genre { Id = 2, Name = "Drama" },
//        new Genre { Id = 3, Name = "Comedy" }
//    }.AsEnumerable());

//    public Task<IEnumerable<Platform>> GetMoviePlatformsAsync() => Task.FromResult(new List<Platform>
//    {
//        new Platform { Id = 1, Name = "Netflix" },
//        new Platform { Id = 2, Name = "DisneyPlus" },
//        new Platform { Id = 3, Name = "AmazonPrime" },
//        new Platform { Id = 4, Name = "AppleTV" }
//    }.AsEnumerable());
//}
