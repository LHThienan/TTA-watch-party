using Microsoft.EntityFrameworkCore;
using Medflix.API.Models;

namespace Medflix.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Movie> Movies { get; set; }
        public DbSet<Room> Rooms { get; set; }
        public DbSet<Bookmark> Bookmarks { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            // m:n Room–User
            modelBuilder.Entity<Room>()
                .HasMany(r => r.Participants)
                .WithMany(u => u.Rooms)
                .UsingEntity<Dictionary<string, object>>(
                "RoomParticipants",
                j => j.HasOne<User>()
                  .WithMany()
                  .HasForeignKey("UserId")
                  .OnDelete(DeleteBehavior.Cascade),
                   j => j.HasOne<Room>()
                  .WithMany()
                  .HasForeignKey("RoomId")
                  .OnDelete(DeleteBehavior.Cascade),
                  j =>
                    {
                    j.HasKey("UserId", "RoomId");
                    j.ToTable("RoomParticipants");
                    }
                );
            modelBuilder.Entity<Bookmark>()
                .HasOne(b => b.User)
                .WithMany(u => u.Bookmarks)
                .HasForeignKey(b => b.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            // ChatMessage relationship (nếu cần)
            modelBuilder.Entity<ChatMessage>()
                .HasOne(cm => cm.User)
                .WithMany() // hoặc .WithMany(u=>u.ChatMessages) nếu muốn
                .HasForeignKey(cm => cm.UserId);
        }
    }
}
