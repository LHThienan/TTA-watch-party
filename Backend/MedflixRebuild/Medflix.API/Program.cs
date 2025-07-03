using Serilog;
using Medflix.API.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Medflix.API.Hubs;
using Medflix.API.Providers;
using Medflix.API.Services.Search;
using Medflix.API.Services.Searchers;
using Medflix.API.Services;
using Microsoft.OpenApi.Models;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using HealthChecks.NpgSql;
using HealthChecks.Uris;
using Microsoft.AspNetCore.Mvc;

var configuration = new ConfigurationBuilder()
    .AddJsonFile("appsettings.json", optional: false, reloadOnChange: true)
    .AddJsonFile("serilog.json", optional: true, reloadOnChange: true)
    .Build();

// Cấu hình Serilog
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(configuration)
    .CreateLogger();

try
{
    Log.Information("Starting up Medflix.API");

    var builder = WebApplication.CreateBuilder(args);

    builder.Host.UseSerilog();
    builder.WebHost.UseUrls("http://localhost:5000");

    // 1. DbContext
    builder.Services.AddDbContext<AppDbContext>(opt =>
        opt.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

    // 2. Các service/searcher/provider
    builder.Services.AddHttpClient<IMovieSearcher, MovieSearcherTmdb>();
    builder.Services.AddScoped<ISearchersProvider, SearchersProvider>();
    builder.Services.AddScoped<IWatchedMediaProvider, WatchedMediaProvider>();
    builder.Services.AddScoped<IBookmarkedMediaProvider, BookmarkedMediaProvider>();
    builder.Services.AddScoped<IRecommandationsProvider, RecommandationsProvider>();
    builder.Services.AddSingleton<IMediaSourcesProvider, FakeMediaSourcesProvider>();
    builder.Services.AddSingleton<ISubtitlesProvider, FakeSubtitlesProvider>();
    builder.Services.AddScoped<AuthService>();

    // 3. CORS
    builder.Services.AddCors(o => o.AddPolicy("AllowFrontend", p =>
        p.WithOrigins("http://localhost:3000")
         .AllowAnyHeader()
         .AllowAnyMethod()
         .AllowCredentials()));

    // 4. JWT Authentication
    var jwtKey = builder.Configuration["Jwt:Key"]!;
    var jwtIssuer = builder.Configuration["Jwt:Issuer"]!;
    var jwtAudience = builder.Configuration["Jwt:Audience"]!;
    builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
       .AddJwtBearer(opts =>
       {
           opts.TokenValidationParameters = new TokenValidationParameters
           {
               ValidateIssuer = true,
               ValidateAudience = true,
               ValidateIssuerSigningKey = true,
               ValidIssuer = jwtIssuer,
               ValidAudience = jwtAudience,
               IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
           };
           opts.Events = new JwtBearerEvents
           {
               OnMessageReceived = ctx =>
               {
                   var token = ctx.Request.Query["access_token"].FirstOrDefault();
                   var path = ctx.HttpContext.Request.Path;
                   if (!string.IsNullOrEmpty(token) &&
                      (path.StartsWithSegments("/watchhub") || path.StartsWithSegments("/chathub")))
                   {
                       ctx.Token = token;
                   }
                   return Task.CompletedTask;
               }
           };
       });

    // 5. Swagger + JWT
    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen(c =>
    {
        c.SwaggerDoc("v1", new OpenApiInfo { Title = "Medflix API", Version = "v1" });
        c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Description = "JWT Bearer scheme. Nhập: Bearer {token}",
            Name = "Authorization",
            In = ParameterLocation.Header,
            Type = SecuritySchemeType.ApiKey,
            Scheme = "Bearer"
        });
        c.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme {
                    Reference = new OpenApiReference {
                        Type = ReferenceType.SecurityScheme,
                        Id   = "Bearer"
                    }
                },
                Array.Empty<string>()
            }
        });
    });

    // 6. HealthChecks
    builder.Services
        .AddHealthChecks()
        .AddNpgSql(builder.Configuration.GetConnectionString("DefaultConnection"),
                   name: "postgres", tags: new[] { "db" })
        .AddUrlGroup(new Uri("https://api.themoviedb.org/3"),
                     name: "tmdb", tags: new[] { "external" });

    // 7. SignalR + Controllers
    builder.Services.AddSignalR();
    builder.Services.AddControllers();

    var app = builder.Build();

    app.UseSerilogRequestLogging();
    app.UseCors("AllowFrontend");

    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Medflix API V1");
        c.RoutePrefix = string.Empty;
    });

    // Global exception handler
    app.UseExceptionHandler(errApp =>
    {
        errApp.Run(async ctx =>
        {
            ctx.Response.StatusCode = 500;
            ctx.Response.ContentType = "application/json";
            var feat = ctx.Features.Get<IExceptionHandlerPathFeature>();
            var pd = new ProblemDetails
            {
                Title = "Internal Error",
                Status = 500,
                Detail = feat?.Error.Message,
                Instance = ctx.Request.Path
            };
            await ctx.Response.WriteAsJsonAsync(pd);
        });
    });

    app.UseRouting();
    app.UseAuthentication();
    app.UseAuthorization();

    // Health checks endpoints
    app.MapHealthChecks("/health/live", new HealthCheckOptions
    {
        Predicate = _ => false,
        ResponseWriter = async (ctx, rep) => {
            ctx.Response.ContentType = "application/json";
            await ctx.Response.WriteAsJsonAsync(new { status = "Healthy" });
        }
    });
    app.MapHealthChecks("/health/ready", new HealthCheckOptions
    {
        Predicate = reg => reg.Tags.Contains("db") || reg.Tags.Contains("external"),
        ResponseWriter = async (ctx, rep) => {
            ctx.Response.ContentType = "application/json";
            var outp = new
            {
                status = rep.Status.ToString(),
                checks = rep.Entries.Select(e => new {
                    name = e.Key,
                    status = e.Value.Status.ToString(),
                    description = e.Value.Description
                })
            };
            await ctx.Response.WriteAsJsonAsync(outp);
        }
    });

    // Map controllers & hubs
    app.MapControllers();
    app.MapHub<WatchHub>("/watchhub");
    app.MapHub<ChatHub>("/chathub");

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application start-up failed");
}
finally
{
    Log.CloseAndFlush();
}
