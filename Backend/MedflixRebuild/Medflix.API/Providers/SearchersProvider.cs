using Medflix.API.Services.Search;
using Medflix.API.Providers;

namespace Medflix.API.Providers;

public class SearchersProvider : ISearchersProvider
{
    public IMovieSearcher MovieSearcher { get; }

    public SearchersProvider(IMovieSearcher movieSearcher)
    {
        MovieSearcher = movieSearcher;
    }
}
