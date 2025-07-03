namespace Medflix.API.Models
{
    public class Bookmark
    {
        public int Id { get; set; }
        public string MediaId { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string PosterImageUrl { get; set; } = string.Empty;
        public string LogoImageUrl { get; set; } = string.Empty;
        public string Platform { get; set; } = string.Empty;
        public double Rating { get; set; }
        public string Year { get; set; } = string.Empty;

        // liên kết với User
        public int UserId { get; set; }
        public User User { get; set; } = null!;
    }
}
