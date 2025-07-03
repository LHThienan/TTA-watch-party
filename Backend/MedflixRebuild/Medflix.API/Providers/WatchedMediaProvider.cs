using Medflix.API.Models.Dtos;
using Medflix.API.Providers;

namespace Medflix.API.Providers;

public class WatchedMediaProvider : IWatchedMediaProvider
{
    private readonly List<WatchedMediaDto> _watched = new();

    public Task<IEnumerable<WatchedMediaDto>> GetWatchedMoviesAsync()
        => Task.FromResult(_watched.AsEnumerable());

    public Task SaveWatchedMovieAsync(WatchedMediaDto movie)
    {
        var existing = _watched.FirstOrDefault(m => m.Media.Id == movie.Media.Id);
        if (existing != null)
        {
            existing.WatchedTimeInSeconds = movie.WatchedTimeInSeconds;
        }
        else
        {
            _watched.Add(movie);
        }
        return Task.CompletedTask;
    }
}
