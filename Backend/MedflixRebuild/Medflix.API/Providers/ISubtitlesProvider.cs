namespace Medflix.API.Providers
{
    public interface ISubtitlesProvider
    {
        IEnumerable<string> GetMovieSubtitles(string imdbId, int seasonNumber, int episodeNumber, string lang);
    }
}
