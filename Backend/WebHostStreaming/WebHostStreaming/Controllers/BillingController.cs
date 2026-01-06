using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Stripe.Checkout;
using System.Collections.Generic;
using System.Security.Claims;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class BillingController : ControllerBase
{
    private readonly IConfiguration _config;

    public BillingController(IConfiguration config)
    {
        _config = config;
    }

    [HttpPost("create-checkout-session")]
    public IActionResult CreateCheckoutSession()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var options = new SessionCreateOptions
        {
            Mode = "subscription",
            SuccessUrl = $"{_config["Stripe:FrontendUrl"]}/payment-success",
            CancelUrl = $"{_config["Stripe:FrontendUrl"]}/subscription",
            LineItems = new List<SessionLineItemOptions>
            {
                new SessionLineItemOptions
                {
                    Price = "price_1Rp17h4MTCPJl2frATin9EY1", // thay bằng Price ID
                    Quantity = 1
                }
            },
            ClientReferenceId = userId
        };

        var service = new SessionService();
        var session = service.Create(options);
        return Ok(new { url = session.Url });
    }
}
