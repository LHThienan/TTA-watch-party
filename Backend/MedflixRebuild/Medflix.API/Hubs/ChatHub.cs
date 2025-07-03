using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Medflix.API.Data;
using Medflix.API.Models;

namespace Medflix.API.Hubs
{
    [Authorize]  // Chỉ user đã auth mới kết nối được
    public class ChatHub : Hub
    {
        private readonly AppDbContext _db;
        public ChatHub(AppDbContext db) => _db = db;

        public override async Task OnConnectedAsync()
        {
            // Nếu FE truyền roomCode qua query string
            var http = Context.GetHttpContext()!;
            var roomCode = http.Request.Query["roomCode"].ToString();
            if (!string.IsNullOrEmpty(roomCode))
                await Groups.AddToGroupAsync(Context.ConnectionId, roomCode);

            await base.OnConnectedAsync();
        }

        public async Task SendMessage(string roomCode, string message)
        {
            // Lấy userId từ token
            var uid = int.Parse(Context.UserIdentifier!);
            var user = await _db.Users.FindAsync(uid);
            if (user == null || user.IsBlocked)
                return; // Nếu user bị block, bỏ qua

            // Lưu tin nhắn vào DB
            var chat = new ChatMessage
            {
                RoomCode = roomCode,
                UserId = uid,
                Content = message,
                Timestamp = DateTime.UtcNow
            };
            _db.ChatMessages.Add(chat);
            await _db.SaveChangesAsync();

            // Broadcast đến tất cả trong phòng
            await Clients.Group(roomCode)
                         .SendAsync("ReceiveMessage", new
                         {
                             userId = uid,
                             username = user.Username,
                             content = message,
                             timestamp = chat.Timestamp
                         });
        }
    }
}
