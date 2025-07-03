namespace Medflix.API.Models.Dtos;

public class WatchedMediaDto
{
    public LiteContentDto Media { get; set; }
    public int WatchedTimeInSeconds { get; set; }
}
