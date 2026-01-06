using Confluent.Kafka;
using Medflix.API.Hubs;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using System;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;


public class KafkaConsumerHostedService : BackgroundService
{
    private readonly IHubContext<WatchPartyHub> _hub;
    private readonly KafkaConfig _config;

    public KafkaConsumerHostedService(IHubContext<WatchPartyHub> hub, IOptions<KafkaConfig> cfg)
    {
        _hub = hub;
        _config = cfg.Value;
    }

    protected override Task ExecuteAsync(CancellationToken stoppingToken)
    {
        Task.Run(() => StartConsumer("watchparty-chat", stoppingToken));
        Task.Run(() => StartConsumer("watchparty-video", stoppingToken));
        return Task.CompletedTask;
    }

    private void StartConsumer(string topic, CancellationToken stoppingToken)
    {
        var conf = new ConsumerConfig
        {
            BootstrapServers = _config.BootstrapServers,
            GroupId = $"medflix-group-{topic}",
            AutoOffsetReset = AutoOffsetReset.Earliest
        };

        using var consumer = new ConsumerBuilder<Ignore, string>(conf).Build();
        consumer.Subscribe(topic);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                var result = consumer.Consume(stoppingToken);
                if (result != null)
                {
                    if (topic == _config.TopicChat)
                    {
                        var msg = JsonSerializer.Deserialize<ChatMessageDto>(result.Message.Value);
                        if (msg != null)
                            _hub.Clients.Group(msg.RoomCode).SendAsync("ReceiveMessage", msg);
                    }
                    else if (topic == _config.TopicVideo)
                    {
                        var state = JsonSerializer.Deserialize<VideoStateDto>(result.Message.Value);
                        if (state != null)
                            _hub.Clients.GroupExcept(state.RoomCode, state.SenderConnectionId)
                                .SendAsync("SyncState", state);
                    }
                }
            }
            catch { }
        }
    }
}

public record ChatMessageDto(string Id, string RoomCode, string UserId, string DisplayName, string Content, bool IsSystem);
public record VideoStateDto(string RoomCode, double CurrentTime, bool IsPlaying, DateTime LastUpdate, string SenderConnectionId);
