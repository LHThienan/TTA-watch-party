namespace Medflix.API.Models
{
    public class ChatMessage
    {
        public int Id { get; set; }
        public string RoomCode { get; set; } = null!;
        public int UserId { get; set; }
        public string Content { get; set; } = null!;
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        public User User { get; set; } = null!;
    }

}
