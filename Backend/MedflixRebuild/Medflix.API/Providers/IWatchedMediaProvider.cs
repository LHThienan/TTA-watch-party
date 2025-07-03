using Medflix.API.Models.Dtos;

namespace Medflix.API.Providers;

public interface IWatchedMediaProvider
{
    Task<IEnumerable<WatchedMediaDto>> GetWatchedMoviesAsync();
    Task SaveWatchedMovieAsync(WatchedMediaDto watchedMovie);
}
