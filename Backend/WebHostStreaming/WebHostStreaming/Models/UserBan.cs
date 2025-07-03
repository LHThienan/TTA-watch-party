using System;

namespace Medflix.API.Models
{
    public class UserBan
    {
        public int Id { get; set; }
        public string UserId { get; set; } = string.Empty;
        public string Reason { get; set; } = string.Empty;
        public DateTime BannedAt { get; set; }
        public DateTime? ExpiresAt { get; set; }
    }
}