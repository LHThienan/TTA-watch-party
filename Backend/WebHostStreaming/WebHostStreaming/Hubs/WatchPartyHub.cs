// File: Hubs/WatchPartyHub.cs
using Medflix.API.Services.Interfaces;
using Medflix.API.Models;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;
using System.Threading.Tasks;
using System;

namespace Medflix.API.Hubs
{
    public class WatchPartyHub : Hub
    {
        private readonly IChatService _chat;
        public WatchPartyHub(IChatService chat) => _chat = chat;

        public Task Join(string partyId)
            => Groups.AddToGroupAsync(Context.ConnectionId, partyId);

        public Task Leave(string partyId)
            => Groups.RemoveFromGroupAsync(Context.ConnectionId, partyId);

        public async Task Send(string partyId, string message)
        {
            // Lấy userId từ token
            var userId = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier)
                         ?? throw new HubException("Unauthenticated");

            // Chuyển partyId về Guid
            var pid = Guid.Parse(partyId);

            // Lưu message qua service với đúng signature
            var saved = await _chat.SaveMessageAsync(pid, userId, message);

            // Broadcast lại message đã lưu
            await Clients.Group(partyId)
                         .SendAsync("ReceiveMessage", saved);
        }
        public async Task Play(string partyId)
        => await Clients.Group(partyId).SendAsync("Play");

        public async Task Pause(string partyId)
            => await Clients.Group(partyId).SendAsync("Pause");

        public async Task Seek(string partyId, double position)
            => await Clients.Group(partyId).SendAsync("Seek", position);
    }
}
