using Medflix.API.Services;
using Medflix.API.Services.Search;

namespace Medflix.API.Providers;

public interface ISearchersProvider
{
    IMovieSearcher MovieSearcher { get; }
}
