// Controllers/ProxyController.cs
using Microsoft.AspNetCore.Mvc;
using System;
using System.Net.Http;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;

namespace Medflix.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProxyController : ControllerBase
    {
        private static readonly HttpClient httpClient = new HttpClient
        {
            Timeout = TimeSpan.FromSeconds(30)
        };
        private readonly ILogger<ProxyController> _logger;

        public ProxyController(ILogger<ProxyController> logger)
        {
            _logger = logger;
        }

        [HttpGet("file")]
        public async Task<IActionResult> File([FromQuery] string url)
        {
            // 1) Validate URL
            if (string.IsNullOrEmpty(url) || !Uri.IsWellFormedUriString(url, UriKind.Absolute))
                return BadRequest("Invalid or missing URL");

            try
            {
                // 2) Build request
                using var request = new HttpRequestMessage(HttpMethod.Get, url);
                request.Headers.UserAgent.ParseAdd("MedflixProxy/1.0");

                // 3) Send and stream headers only
                using var response = await httpClient.SendAsync(request, HttpCompletionOption.ResponseHeadersRead);

                // 4) If non-200, bubble up status
                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning("ProxyController: upstream returned {StatusCode} for {Url}", response.StatusCode, url);
                    return StatusCode((int)response.StatusCode);
                }

                // 5) Read content type & stream
                var contentType = response.Content.Headers.ContentType?.MediaType
                                  ?? "application/octet-stream";
                Response.Headers.Add("Access-Control-Allow-Origin", "*");
                var stream = await response.Content.ReadAsStreamAsync();
                return File(stream, contentType);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "ProxyController error fetching {Url}", url);
                return StatusCode(502, "Error proxying resource");
            }
        }
    }
}
