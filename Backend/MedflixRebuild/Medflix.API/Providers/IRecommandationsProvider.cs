using Medflix.API.Models.Dtos;

namespace Medflix.API.Providers;

public interface IRecommandationsProvider
{
    Task<IEnumerable<LiteContentDto>> GetMoviesRecommandationsAsync();
}
