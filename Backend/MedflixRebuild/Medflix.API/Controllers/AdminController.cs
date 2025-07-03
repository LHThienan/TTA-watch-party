using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Medflix.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AdminController : ControllerBase
{
    [HttpGet("secret")]
    [Authorize(Roles = "Admin")] // Chỉ Admin mới gọi được
    public IActionResult GetSecret()
    {
        return Ok("You are an Admin!");
    }

    [HttpGet("public")]
    public IActionResult GetPublic()
    {
        return Ok("This is public.");
    }
}
