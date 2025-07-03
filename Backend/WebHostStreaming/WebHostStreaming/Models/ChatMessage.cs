using System;

namespace Medflix.API.Models
{
    public class ChatMessage
    {
        public Guid Id { get; set; }
        public Guid WatchPartyId { get; set; }
        public string UserId { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public DateTime SentAt { get; set; }
    }
}
