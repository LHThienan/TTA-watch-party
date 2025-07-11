// src/Services/Interfaces/IChatService.cs
using Medflix.API.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Medflix.API.Services.Interfaces
{
    public interface IChatService
    {
        // Lấy lịch sử chat đã bao gồm DisplayName
        Task<IEnumerable<ChatMessage>> GetMessagesAsync(Guid partyId);
        // Lưu tin nhắn và trả về ChatMessage với DisplayName
        Task<ChatMessage> SaveMessageAsync(Guid partyId, string userId, string content);
        Task<bool> IsBannedAsync(string userId);
    }
}