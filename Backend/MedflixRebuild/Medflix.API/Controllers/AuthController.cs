using Microsoft.AspNetCore.Mvc;
using Medflix.API.Services;
using Medflix.API.Helpers;
using Medflix.API.Models.Dtos;

namespace Medflix.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;
    private readonly IConfiguration _config;

    public AuthController(AuthService authService, IConfiguration config)
    {
        _authService = authService;
        _config = config;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto request)
    {
        var success = await _authService.Register(request.Username, request.Email, request.Password);
        if (!success) return BadRequest("Email already exists");
        return Ok("Registered");
    }
    [HttpPost("register-admin")]
    public async Task<IActionResult> RegisterAdmin([FromBody] RegisterDto request)
    {
        // Gọi AuthService với role = "Admin"
        var success = await _authService.Register(
            request.Username,
            request.Email,
            request.Password,
            role: "Admin"        // truyền thêm tham số role
        );

        if (!success)
            return BadRequest("Email already exists");

        return Ok("Admin registered");
    }
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto request)
    {
        var user = await _authService.Login(request.Email, request.Password);
        if (user == null) return BadRequest("Sai email hoặc mật khẩu");

        var token = _authService.GenerateJwtToken(user, _config);
        return Ok(new { token });
    }

}
