using Medflix.API.Providers;

public class FakeSubtitlesProvider : ISubtitlesProvider
{
    public IEnumerable<string> GetMovieSubtitles(string imdbId, int seasonNumber, int episodeNumber, string lang)
    {
        return new List<string>
        {
            $"https://fake-subtitles.medflix.com/{lang}/{imdbId}.vtt"
        };
    }
}