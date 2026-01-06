using Medflix.API.Services.Interfaces;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;
using System;
using System.Collections.Concurrent;
using System.Threading.Tasks;

namespace Medflix.API.Hubs
{
    public class WatchPartyHub : Hub
    {
        private readonly IChatService _chat;
        private readonly IWatchPartyService _partyService;
        private readonly IBanService _banService;

        // roomCode -> hostConnectionId
        private static readonly ConcurrentDictionary<string, string> RoomHosts = new();

        // connectionId -> roomCode
        private static readonly ConcurrentDictionary<string, string> ConnectionToRoom = new();

        // roomCode -> (Position, IsPlaying, LastUpdate)
        private static readonly ConcurrentDictionary<string, (double Position, bool IsPlaying, DateTime LastUpdate)> RoomVideoStates = new();

        public WatchPartyHub(IChatService chat, IWatchPartyService partyService, IBanService banService)
        {
            _chat = chat;
            _partyService = partyService;
            _banService = banService;
        }

        // Client gọi khi vào phòng
        public async Task<object> Join(string roomCode)
        {
            if (string.IsNullOrWhiteSpace(roomCode))
                throw new HubException("Room code is required");

            await Groups.AddToGroupAsync(Context.ConnectionId, roomCode);
            ConnectionToRoom[Context.ConnectionId] = roomCode;

            var userName = Context.User?.FindFirstValue("displayName") ?? "Người dùng";

            // Gán host nếu phòng chưa có
            var isHost = RoomHosts.TryAdd(roomCode, Context.ConnectionId);

            await Clients.Group(roomCode).SendAsync("ReceiveMessage", new
            {
                id = Guid.NewGuid().ToString(),
                userId = "system",
                displayName = "Hệ thống",
                content = $"{userName} vừa tham gia phòng",
                isSystem = true
            });

            // Lấy trạng thái hiện tại
            var state = RoomVideoStates.TryGetValue(roomCode, out var s)
                ? s
                : (Position: 0d, IsPlaying: false, LastUpdate: DateTime.UtcNow);

            double currentTime = state.Position;
            if (state.IsPlaying)
            {
                var elapsed = (DateTime.UtcNow - state.LastUpdate).TotalSeconds;
                currentTime += elapsed;
            }

            // Trả về snapshot để member sync ngay khi join
            return new
            {
                IsHost = isHost,
                currentTime,
                isPlaying = state.IsPlaying,
                lastUpdate = state.LastUpdate
            };
        }

        // Member bấm "Rời phòng"
        public async Task Leave()
        {
            if (!ConnectionToRoom.TryGetValue(Context.ConnectionId, out var roomCode))
                return;

            await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomCode);
            ConnectionToRoom.TryRemove(Context.ConnectionId, out _);

            var userName = Context.User?.FindFirstValue("displayName") ?? "Người dùng";

            // Nếu là host → đóng phòng
            if (RoomHosts.TryGetValue(roomCode, out var hostId) && hostId == Context.ConnectionId)
            {
                await Clients.Group(roomCode).SendAsync("RoomClosed", "Host đã thoát, phòng bị đóng.");
                RoomHosts.TryRemove(roomCode, out _);
                RoomVideoStates.TryRemove(roomCode, out _);
            }
            else
            {
                await Clients.Group(roomCode).SendAsync("ReceiveMessage", new
                {
                    id = Guid.NewGuid().ToString(),
                    userId = "system",
                    displayName = "Hệ thống",
                    content = $"{userName} đã rời phòng",
                    isSystem = true
                });
            }
        }

        // Host bấm "Đóng phòng"
        public async Task CloseRoom(string roomCode)
        {
            if (string.IsNullOrWhiteSpace(roomCode))
                throw new HubException("Room code is required");

            if (!RoomHosts.TryGetValue(roomCode, out var hostId) || hostId != Context.ConnectionId)
                throw new HubException("Only host can close the room");

            await Clients.Group(roomCode).SendAsync("RoomClosed", "Phòng đã được host đóng.");
            RoomHosts.TryRemove(roomCode, out _);
            RoomVideoStates.TryRemove(roomCode, out _);
        }

        public override async Task OnDisconnectedAsync(Exception exception)
        {
            if (ConnectionToRoom.TryRemove(Context.ConnectionId, out var roomCode))
            {
                var userName = Context.User?.FindFirstValue("displayName") ?? "Người dùng";

                if (RoomHosts.TryGetValue(roomCode, out var hostId) && hostId == Context.ConnectionId)
                {
                    await Clients.Group(roomCode).SendAsync("RoomClosed", "Host đã thoát, phòng bị đóng.");
                    RoomHosts.TryRemove(roomCode, out _);
                    RoomVideoStates.TryRemove(roomCode, out _);
                }
                else
                {
                    await Clients.Group(roomCode).SendAsync("ReceiveMessage", new
                    {
                        id = Guid.NewGuid().ToString(),
                        userId = "system",
                        displayName = "Hệ thống",
                        content = $"{userName} đã rời phòng",
                        isSystem = true
                    });
                }
            }

            await base.OnDisconnectedAsync(exception);
        }

        // Chat
        public async Task Send(string roomCode, string message)
        {
            if (string.IsNullOrWhiteSpace(message)) return;

            var userId = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier)
                         ?? throw new HubException("Unauthenticated");

            var party = await _partyService.GetByShortCodeAsync(roomCode)
                        ?? throw new HubException("Invalid room code");

            var saved = await _chat.SaveMessageAsync(party.Id, userId, message);
            await Clients.Group(roomCode).SendAsync("ReceiveMessage", saved);
        }

        // Video controls
        public async Task Play(string roomCode, double position)
        {
            RoomVideoStates[roomCode] = (position, true, DateTime.UtcNow);
            await Clients.Group(roomCode).SendAsync("Play", position);
        }

        public async Task Pause(string roomCode, double position)
        {
            RoomVideoStates[roomCode] = (position, false, DateTime.UtcNow);
            await Clients.Group(roomCode).SendAsync("Pause", position);
        }

        public async Task Seek(string roomCode, double position)
        {
            var isPlaying = RoomVideoStates.TryGetValue(roomCode, out var state) ? state.IsPlaying : false;
            RoomVideoStates[roomCode] = (position, isPlaying, DateTime.UtcNow);
            await Clients.Group(roomCode).SendAsync("Seek", position);
        }

        // 🔥 NEW: Host báo trạng thái định kỳ
        public async Task SyncState(string roomCode, double position, bool isPlaying)
        {
            RoomVideoStates[roomCode] = (position, isPlaying, DateTime.UtcNow);

            await Clients.GroupExcept(roomCode, Context.ConnectionId).SendAsync("SyncState", new
            {
                currentTime = position,
                isPlaying,
                lastUpdate = DateTime.UtcNow
            });
        }

        // Admin ban/unban
        public async Task BanUser(string targetUserId, string reason, DateTime? expiresAt)
        {
            if (!Context.User.IsInRole("Admin"))
                throw new HubException("You are not authorized to ban users.");

            await _banService.BanUserAsync(targetUserId, reason, expiresAt);
            await Clients.User(targetUserId).SendAsync("UserBanned", targetUserId);
        }

        public async Task UnbanUser(string targetUserId)
        {
            if (!Context.User.IsInRole("Admin"))
                throw new HubException("You are not authorized to unban users.");

            await _banService.UnbanUserAsync(targetUserId);
            await Clients.User(targetUserId).SendAsync("UserUnbanned", targetUserId);
        }
    }
}
