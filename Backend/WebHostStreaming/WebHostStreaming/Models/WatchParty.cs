using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Medflix.API.Models
{
    public class WatchParty
    {
        [Key]
        public Guid Id { get; set; }
        public string MovieId { get; set; } = string.Empty;
        public string HostUserId { get; set; } = string.Empty;
        public string ShortCode { get; set; }

        public DateTime CreatedAt { get; set; }
        public List<WatchPartyUser> Participants { get; set; } = new();
    }
    public class WatchPartyUser
    {
        public Guid WatchPartyId { get; set; }
        public WatchParty WatchParty { get; set; } = default!;
        public string UserId { get; set; } = string.Empty;
        public AppUser User { get; set; } = default!;
    }
}