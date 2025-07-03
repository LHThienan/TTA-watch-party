using Medflix.API.Models.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Medflix.API.Services.Search
{
    public interface IMovieSearcher
    {
        Task<IEnumerable<Genre>> GetMovieGenresAsync();
        Task<IEnumerable<Platform>> GetMoviePlatformsAsync();

        Task<PagedResult<LiteContentDto>> GetPopularMoviesAsync(int page = 1, int pageSize = 20);
        Task<PagedResult<LiteContentDto>> SearchMoviesAsync(string text, int page = 1, int pageSize = 20);
        Task<PagedResult<LiteContentDto>> GetSimilarMoviesAsync(string id, int page = 1, int pageSize = 20);
        Task<IEnumerable<LiteContentDto>> GetMoviesByGenreAsync(int genreId, int page = 1);
        Task<IEnumerable<LiteContentDto>> GetMoviesByPlatformAsync(int platformId, int page = 1);
        Task<IEnumerable<LiteContentDto>> GetPopularNetflixMoviesAsync();
        Task<IEnumerable<LiteContentDto>> GetPopularDisneyPlusMoviesAsync();
        Task<IEnumerable<LiteContentDto>> GetPopularAmazonPrimeMoviesAsync();
        Task<IEnumerable<LiteContentDto>> GetPopularAppleTvMoviesAsync();
        Task<IEnumerable<LiteContentDto>> GetMoviesOfTodayAsync();

        Task<ContentDto> GetMovieDetailsAsync(string id);
    }
}
