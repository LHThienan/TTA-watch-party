using Medflix.API.Models.Dtos;
using Medflix.API.Providers;
using System.Linq;

namespace Medflix.API.Providers
{
    public class RecommandationsProvider : IRecommandationsProvider
    {
        private readonly ISearchersProvider _searchers;

        public RecommandationsProvider(ISearchersProvider searchers)
        {
            _searchers = searchers;
        }

        public async Task<IEnumerable<LiteContentDto>> GetMoviesRecommandationsAsync()
        {
            // Lấy paged result
            var paged = await _searchers.MovieSearcher.GetPopularMoviesAsync();

            // Lấy ra danh sách Items rồi shuffle & take 5
            return paged.Items
                        .OrderBy(_ => Guid.NewGuid())
                        .Take(5);
        }
    }
}
