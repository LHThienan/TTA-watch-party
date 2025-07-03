// -------------------------------
// File: Medflix.API/Data/MedflixDbContext.cs
// -------------------------------
using Medflix.API.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Medflix.API.Data
{
    public class MedflixDbContext : Microsoft.AspNetCore.Identity.EntityFrameworkCore.IdentityDbContext<AppUser>
    {
        public MedflixDbContext(DbContextOptions<MedflixDbContext> options)
            : base(options) { }

        public DbSet<WatchParty> WatchParties { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }
        public DbSet<UserBan> UserBans { get; set; }
        public DbSet<WatchPartyUser> WatchPartyUsers { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Composite primary key for WatchPartyUser
            builder.Entity<WatchPartyUser>()
                .HasKey(wpu => new { wpu.WatchPartyId, wpu.UserId });

            // Configure relationships
            builder.Entity<WatchPartyUser>()
                .HasOne(wpu => wpu.WatchParty)
                .WithMany(wp => wp.Participants)
                .HasForeignKey(wpu => wpu.WatchPartyId);

            builder.Entity<WatchPartyUser>()
                .HasOne(wpu => wpu.User)
                .WithMany()
                .HasForeignKey(wpu => wpu.UserId);
        }
    }
}
