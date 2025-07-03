namespace Medflix.API.Models;

public class Room
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string HostId { get; set; } = string.Empty;
    public string VideoUrl { get; set; } = string.Empty;
    // m:n participants
    public ICollection<User> Participants { get; set; } = new List<User>();
}
