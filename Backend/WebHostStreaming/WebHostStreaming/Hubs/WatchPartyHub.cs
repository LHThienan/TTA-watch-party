using Medflix.API.Services.Interfaces;
using Medflix.API.Models;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;
using System.Threading.Tasks;
using Medflix.API.Services.Implementations;
using MonoTorrent.Client;
using System;

namespace Medflix.API.Hubs
{
    public class WatchPartyHub : Hub
    {
        private readonly IChatService _chat;
        private readonly IWatchPartyService _partyService;
        private readonly IBanService _banService;

        public WatchPartyHub(
            IChatService chat,
            IWatchPartyService partyService,
            IBanService banService)
        {
            _chat = chat;
            _partyService = partyService;
            _banService = banService;
        }

        public async Task Join(string roomCode)
            => await Groups.AddToGroupAsync(Context.ConnectionId, roomCode);

        public async Task Leave(string roomCode)
            => await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomCode);

        public async Task Send(string roomCode, string message)
        {
            var userId = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier)
                         ?? throw new HubException("Unauthenticated");

            var party = await _partyService.GetByShortCodeAsync(roomCode)
                        ?? throw new HubException("Invalid room code");

            var saved = await _chat.SaveMessageAsync(party.Id, userId, message);

            await Clients.Group(roomCode)
                         .SendAsync("ReceiveMessage", saved);
        }

        public async Task Play(string roomCode)
            => await Clients.Group(roomCode).SendAsync("Play");

        public async Task Pause(string roomCode)
            => await Clients.Group(roomCode).SendAsync("Pause");

        public async Task Seek(string roomCode, double position)
            => await Clients.Group(roomCode).SendAsync("Seek", position);

        // Chặn user
        public async Task BanUser(string targetUserId, string reason, DateTime? expiresAt)
        {
           if (!Context.User.IsInRole("Admin"))
               throw new HubException("You are not authorized to ban users.");

           // Gọi service với đúng 3 tham số
           await _banService.BanUserAsync(targetUserId, reason, expiresAt);

           // Thông báo lại cho group (tùy chọn)
           await Clients.Group(targetUserId)
                        .SendAsync("UserBanned", targetUserId);
        }
       // Bỏ chặn user
        public async Task UnbanUser(string targetUserId)
        {
           if (!Context.User.IsInRole("Admin"))
               throw new HubException("You are not authorized to unban users.");

           await _banService.UnbanUserAsync(targetUserId);

           await Clients.Group(targetUserId)
                        .SendAsync("UserUnbanned", targetUserId);
        }
     }
}
