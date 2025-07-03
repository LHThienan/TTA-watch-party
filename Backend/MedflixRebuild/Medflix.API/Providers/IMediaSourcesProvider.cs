namespace Medflix.API.Providers
{
    public interface IMediaSourcesProvider
    {
        IEnumerable<string> GetVoSources(string mediaId, string title, string year, int seasonNumber, int episodeNumber, string imdbId);
        IEnumerable<string> GetVfSources(string mediaId, string title, string year, int seasonNumber, int episodeNumber, string imdbId);
    }
}
