namespace Medflix.API.Models
{
    public class User
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = "User";
        public bool IsBlocked { get; set; } = false;
        // ✅ Giữ collection để cấu hình m:n
        public ICollection<Room> Rooms { get; set; } = new List<Room>();
        public ICollection<Bookmark> Bookmarks { get; set; } = new List<Bookmark>();

    }
}
