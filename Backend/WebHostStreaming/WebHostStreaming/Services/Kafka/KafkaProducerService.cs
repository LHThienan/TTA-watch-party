using Confluent.Kafka;
using Microsoft.Extensions.Options;
using System.Text.Json;
using System.Threading.Tasks;

namespace Medflix.API.Kafka
{
    public class KafkaProducerService
    {
        private readonly IProducer<Null, string> _producer;

        public KafkaProducerService(IOptions<KafkaConfig> config)
        {
            var p = new ProducerConfig { BootstrapServers = config.Value.BootstrapServers };
            _producer = new ProducerBuilder<Null, string>(p).Build();
        }

        public async Task PublishAsync<T>(string topic, T message)
        {
            var json = JsonSerializer.Serialize(message);
            await _producer.ProduceAsync(topic, new Message<Null, string> { Value = json });
        }
    }
}

public class KafkaConfig
{
    public string BootstrapServers { get; set; } = "";
    public string TopicChat { get; set; } = "";
    public string TopicVideo { get; set; } = "";
}
