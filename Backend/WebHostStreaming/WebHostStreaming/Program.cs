using Medflix.API.Data;
using Medflix.API.Models;
using Medflix.API.Services.Interfaces;
using Medflix.API.Services.Implementations;
using Medflix.API.Hubs;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using MoviesAPI.Services;
using System.Text;
using MoviesAPI.Services.Content;
using System.Text.Json.Serialization;
using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;
using Medflix.API.Services;
using WebHostStreaming.Providers;
using WebHostStreaming.Providers.AvailableVideosListProvider;
using WebHostStreaming.Providers.TorrentContentProvider;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using System;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using System.Threading.Tasks;
using WebHostStreaming.Services;
using MoviesAPI.Services.Torrent;
using WebHostStreaming.Torrent;


var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;
// Đưa section "MoviesAPI" vào IOptions<MoviesApiConfig>
builder.Services.Configure<MoviesApiConfig>(
    config.GetSection("MoviesAPI")
);

builder.Services.AddCors(opts =>
{
    opts.AddPolicy("FE", policy => policy
      .WithOrigins("http://localhost:3000")
      .AllowAnyMethod()
      .AllowAnyHeader()
      .AllowCredentials());
});
// 1) EF Core + IdentityCore (no cookies!)
builder.Services.AddDbContext<MedflixDbContext>(o =>
    o.UseNpgsql(config.GetConnectionString("DefaultConnection")));
builder.Services.AddIdentityCore<AppUser>(options =>
{
    options.Password.RequiredLength = 8;
    options.Password.RequireNonAlphanumeric = false;
})
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<MedflixDbContext>()
    .AddDefaultTokenProviders();

// 2) JWT – make it the only scheme
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidIssuer = config["Jwt:Issuer"],
        ValidAudience = config["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(
                                     Encoding.UTF8.GetBytes(config["Jwt:Key"])),
        NameClaimType = JwtRegisteredClaimNames.Sub,
        RoleClaimType = ClaimTypes.Role
    };
    // **Thêm đoạn sau** để SignalR có thể truyền token lên qua query string
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            // Lấy access_token từ query string nếu request vào hub
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) &&
                path.StartsWithSegments("/watchpartyHub"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        }
    };
});

// 3) Swagger + JWT button
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Medflix API", Version = "v1" });
    var jwtScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Reference = new OpenApiReference
        {
            Type = ReferenceType.SecurityScheme,
            Id = "Bearer"
        }
    };
    c.AddSecurityDefinition("Bearer", jwtScheme);
    c.AddSecurityRequirement(new OpenApiSecurityRequirement {
        { jwtScheme, Array.Empty<string>() }
    });
});

// 4) MoviesAPI factories
var tmdbKey = config["MoviesAPI:TmdbApiKey"];
builder.Services.AddSingleton<IMovieSearcher>(_ =>
    MoviesAPIFactory.Instance.CreateMovieSearcher(tmdbKey));
builder.Services.AddSingleton(_ =>
    MoviesAPIFactory.Instance.CreateSubstitlesSearchManager(AppContext.BaseDirectory));
builder.Services.AddSingleton(_ =>
    MoviesAPIFactory.Instance.CreateTorrentSearchManager());


Stripe.StripeConfiguration.ApiKey = builder.Configuration["Stripe:SecretKey"];

// 5) Business services
builder.Services.AddScoped<IWatchPartyService, WatchPartyService>();
builder.Services.AddScoped<IChatService, ChatService>();
builder.Services.AddScoped<IBanService, BanService>();

// 6) SignalR + Controllers
builder.Services.AddSignalR();
builder.Services.Configure<MoviesApiConfig>(
    builder.Configuration.GetSection("MoviesAPI")
);
builder.Services.AddSingleton<ISearchersProvider, SearchersProvider>();
builder.Services.AddSingleton<IRecommandationsProvider, RecommandationsProvider>();
builder.Services.AddSingleton<IWatchedMediaProvider, WatchedMediaProvider>();
builder.Services.AddSingleton<IWatchHistoryProvider, WatchHistoryProvider>();
builder.Services.AddSingleton<IBookmarkedMediaProvider, BookmarkedMediaProvider>();
builder.Services.AddSingleton<TorrentSearchManager>(_ =>
    MoviesAPIFactory.Instance.CreateTorrentSearchManager());
builder.Services.AddScoped<IAvailableVideosListProvider, AvailableVideosListProvider>();
builder.Services.AddScoped<ITorrentClientProvider, TorrentClientProvider>();
builder.Services.AddSingleton<TorrentDownloader>();
builder.Services.AddScoped<ITorrentHistoryProvider, TorrentHistoryProvider>();

// 7) JSON options
builder.Services
  .AddControllers()
  .AddJsonOptions(opts =>
  {
      opts.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
      opts.JsonSerializerOptions.WriteIndented = true;
  });
// 8) Redis Cache
builder.Services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = config["Redis:ConnectionString"] ?? "localhost:6379";
    options.InstanceName = "Medflix_";
});
// optional: service dùng Redis
builder.Services.AddScoped<CacheService>();


var app = builder.Build();
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
}

using (var scope = app.Services.CreateScope())
{
    var svcProvider = scope.ServiceProvider;
    var roleMgr = svcProvider.GetRequiredService<RoleManager<IdentityRole>>();
    var userMgr = svcProvider.GetRequiredService<UserManager<AppUser>>();

    // 1) Tạo role Admin nếu chưa có
    if (!await roleMgr.RoleExistsAsync("Admin"))
        await roleMgr.CreateAsync(new IdentityRole("Admin"));

    // 2) Gán user A (admin@example.com) vào role Admin
    var adminUser = await userMgr.FindByEmailAsync("adminB@example.com");
    if (adminUser != null && !await userMgr.IsInRoleAsync(adminUser, "Admin"))
        await userMgr.AddToRoleAsync(adminUser, "Admin");
}
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();    // ← show full stack traces
    app.UseSwagger();
    app.UseSwaggerUI(c =>
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Medflix API v1"));
}
app.UseStaticFiles();          // serve wwwroot
app.UseRouting();
app.UseCors("FE");
app.UseAuthentication();
app.UseAuthorization();

app.UseEndpoints(endpoints =>
{
    endpoints.MapControllers();
    endpoints.MapHub<WatchPartyHub>("/watchpartyHub");
});

app.Run();