namespace Medflix.API.Models.Dtos;

public class ContentDto : LiteContentDto
{
    public string Id { get; set; }
    public string Title { get; set; }
    public string? Description { get; set; }
    public string? PosterImageUrl { get; set; }
    public string? LogoImageUrl { get; set; }
    public string? BackgroundImageUrl { get; set; }  // ✅ thêm
    public string Platform { get; set; }
    public List<string> Genres { get; set; } = new();
    public DateTime ReleaseDate { get; set; }
    public string? Year { get; set; }     // ✅ thêm
    public double? Rating { get; set; }   // ✅ thêm
    public string? YoutubeTrailerUrl { get; set; } // ✅ FE cần
    public string? ImdbId { get; set; }
}
