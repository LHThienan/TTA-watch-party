using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace Medflix.API.Models
{
    public class ChatMessage
    {
        public Guid Id { get; set; }
        public Guid WatchPartyId { get; set; }
        public string UserId { get; set; } = string.Empty;
        [NotMapped]
        public string DisplayName { get; set; }
        public string Content { get; set; } = string.Empty;
        public DateTime SentAt { get; set; }
    }
}
