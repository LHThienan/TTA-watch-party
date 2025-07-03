
using MoviesAPI.Services.Content.Dtos;
using System;

namespace WebHostStreaming.Models
{
    public class WatchedMediaDto
    {
        public string MediaId { get; set; }
        public float TotalDuration { get; set; }
        public float CurrentTime { get; set; }
        public int SeasonNumber { get; set; }
        public int EpisodeNumber { get; set; }
        public string VideoSource { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}
