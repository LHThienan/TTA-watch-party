using Medflix.API.Models.Dtos;

namespace Medflix.API.Providers;

public interface IBookmarkedMediaProvider
{
    Task<IEnumerable<LiteContentDto>> GetBookmarkedMoviesAsync();
    Task SaveMovieBookmarkAsync(LiteContentDto movie);
    Task DeleteMovieBookmarkAsync(string movieId);
    Task<bool> MovieBookmarkExistsAsync(string movieId);
}
