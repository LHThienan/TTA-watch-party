using Medflix.API.Providers;

namespace Medflix.API.Services
{
    public class FakeMediaSourcesProvider : IMediaSourcesProvider
    {
        public IEnumerable<string> GetVoSources(string mediaId, string title, string year, int seasonNumber, int episodeNumber, string imdbId)
        {
            return new[] {
                "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            };
        }

        public IEnumerable<string> GetVfSources(string mediaId, string title, string year, int seasonNumber, int episodeNumber, string imdbId)
        {
            return new[] {
                "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4"
            };
        }
    }
}
