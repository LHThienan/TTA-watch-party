namespace Medflix.API.Models.Dtos;

public class LiteContentDto
{
    public string Id { get; set; }
    public string Title { get; set; }
    public string PosterImageUrl { get; set; }
    public string LogoImageUrl { get; set; }
    public string Platform { get; set; }
    public double Rating { get; set; }
    public string Year { get; set; }
}
