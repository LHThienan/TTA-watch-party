using Medflix.API.Models.Dtos;
using Medflix.API.Providers;

namespace Medflix.API.Providers;

public class BookmarkedMediaProvider : IBookmarkedMediaProvider
{
    private readonly List<LiteContentDto> _bookmarks = new();

    public Task<IEnumerable<LiteContentDto>> GetBookmarkedMoviesAsync()
        => Task.FromResult(_bookmarks.AsEnumerable());

    public Task SaveMovieBookmarkAsync(LiteContentDto movie)
    {
        if (!_bookmarks.Any(b => b.Id == movie.Id))
            _bookmarks.Add(movie);
        return Task.CompletedTask;
    }

    public Task DeleteMovieBookmarkAsync(string movieId)
    {
        var movie = _bookmarks.FirstOrDefault(m => m.Id == movieId);
        if (movie != null)
            _bookmarks.Remove(movie);
        return Task.CompletedTask;
    }

    public Task<bool> MovieBookmarkExistsAsync(string movieId)
    {
        return Task.FromResult(_bookmarks.Any(m => m.Id == movieId));
    }
}
