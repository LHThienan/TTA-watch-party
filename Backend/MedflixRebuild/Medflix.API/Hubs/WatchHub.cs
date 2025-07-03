using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;

namespace Medflix.API.Hubs
{
    [Authorize]
    public class WatchHub : Hub
    {
        public override async Task OnConnectedAsync()
        {
            // Bạn có thể log hoặc validate user ở đây
            await base.OnConnectedAsync();
        }

        public async Task JoinRoom(string roomCode)
        {
            // TODO: validate roomCode tồn tại trong DB nếu cần
            await Groups.AddToGroupAsync(Context.ConnectionId, roomCode);
            var userId = Context.User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
            await Clients.Group(roomCode).SendAsync("UserJoined", userId);
        }

        public async Task LeaveRoom(string roomCode)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomCode);
            var userId = Context.User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
            await Clients.Group(roomCode).SendAsync("UserLeft", userId);
        }

        public async Task SyncPlay(string roomCode, double currentTime)
            => await Clients.OthersInGroup(roomCode).SendAsync("SyncPlay", currentTime);

        public async Task SyncPause(string roomCode, double currentTime)
            => await Clients.OthersInGroup(roomCode).SendAsync("SyncPause", currentTime);

        public async Task Seek(string roomCode, double time)
            => await Clients.OthersInGroup(roomCode).SendAsync("Seek", time);
    }
}
