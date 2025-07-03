using Microsoft.AspNetCore.Identity;

namespace Medflix.API.Models
{
    public class AppUser : IdentityUser
    {
        public string? DisplayName { get; set; }
        public string? AvatarUrl { get; set; }
    }
}