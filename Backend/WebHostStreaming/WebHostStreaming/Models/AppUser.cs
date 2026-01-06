using Microsoft.AspNetCore.Identity;

namespace Medflix.API.Models
{
    public class AppUser : IdentityUser
    {
        public string? DisplayName { get; set; }
        public string? AvatarUrl { get; set; }
        public string? Gender { get; set; }   // Added for profile gender
        public bool IsPremium { get; set; } = false;
        public bool IsEmailConfirmed { get; set; } = false; // email xác thực
        public string EmailVerificationCode { get; set; }   // lưu mã OTP
    }
}
