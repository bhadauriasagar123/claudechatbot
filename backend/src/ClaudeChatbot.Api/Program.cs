using System.Security.Claims;
using ClaudeChatbot.Api.Extensions;
using ClaudeChatbot.Api.Middleware;
using ClaudeChatbot.Api.Services;
using ClaudeChatbot.Application.Common.Interfaces.Services;
using ClaudeChatbot.Infrastructure;
using ClaudeChatbot.Infrastructure.Persistence;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Serilog;
using Serilog.Events;

var builder = WebApplication.CreateBuilder(args);

builder.Configuration
    .AddEnvironmentVariables()
    .AddUserSecrets<Program>(optional: true);

// Stop Kestrel from advertising itself in the `Server` response header.
// (Middleware can't strip this — Kestrel writes it after the response pipeline.)
builder.WebHost.ConfigureKestrel(o => o.AddServerHeader = false);

builder.Host.UseSerilog((ctx, services, cfg) => cfg
    .ReadFrom.Configuration(ctx.Configuration)
    .ReadFrom.Services(services)
    .Enrich.FromLogContext());

// --- Services -----------------------------------------------------------

builder.Services.AddInfrastructure(builder.Configuration);

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();

builder.Services.AddJwtAuthentication(builder.Configuration);
builder.Services.AddAuthorization();

builder.Services.AddAppRateLimiting();
builder.Services.AddAppResponseCompression();
builder.Services.AddAppHealthChecks();

const string CorsPolicyName = "WebClient";
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
                     ?? Array.Empty<string>();

builder.Services.AddCors(options =>
{
    options.AddPolicy(CorsPolicyName, policy =>
    {
        if (allowedOrigins.Length == 0)
        {
            policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
        }
        else
        {
            policy.WithOrigins(allowedOrigins)
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        }
    });
});

// When running behind a reverse proxy (nginx/cloudflare/etc), trust the X-Forwarded-*
// headers so RemoteIpAddress reflects the real client (used by rate-limiting partitions).
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownNetworks.Clear();
    options.KnownProxies.Clear();
});

builder.Services.AddControllers();
builder.Services.AddSwaggerWithJwt();

var app = builder.Build();

// --- Pipeline -----------------------------------------------------------

app.UseForwardedHeaders();

var enableSwagger = app.Environment.IsDevelopment()
    || app.Configuration.GetValue("Swagger:EnableInProduction", false);

if (enableSwagger)
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Claude Chatbot API v1");
        c.RoutePrefix = "swagger";
    });
}

var applyMigrations = app.Environment.IsDevelopment()
    || app.Configuration.GetValue("Deployment:ApplyMigrationsOnStartup", false);

if (applyMigrations)
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    try
    {
        await db.Database.MigrateAsync();
        Log.Information("Database migrations applied.");
    }
    catch (Exception ex)
    {
        Log.Warning(ex,
            "Could not apply migrations on startup. " +
            "Ensure Postgres is running and reachable.");
    }
}

try
{
    await PortfolioDemoSeeder.TrySeedAsync(app.Services, app.Configuration);
}
catch (Exception ex)
{
    Log.Warning(ex, "Portfolio demo seed failed.");
}

// Security headers must run early so they end up on every response, including
// 401s emitted by the auth middleware and rate-limit rejections.
app.UseMiddleware<SecurityHeadersMiddleware>();

app.UseResponseCompression();

app.UseSerilogRequestLogging(opts =>
{
    // Don't drown logs in `/health` probe noise: success → Verbose, only escalate on failure.
    opts.GetLevel = (httpContext, elapsed, ex) =>
    {
        if (ex is not null) return LogEventLevel.Error;
        if (httpContext.Response.StatusCode >= 500) return LogEventLevel.Error;
        var path = httpContext.Request.Path.Value;
        if (path is not null && path.StartsWith("/health", StringComparison.OrdinalIgnoreCase))
            return LogEventLevel.Verbose;
        return LogEventLevel.Information;
    };

    // Tag every request log with user id (when authenticated) and the client IP
    // we resolved through forwarded headers — invaluable when grepping production logs.
    opts.EnrichDiagnosticContext = (diag, http) =>
    {
        var userId = http.User?.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!string.IsNullOrEmpty(userId)) diag.Set("UserId", userId);

        var ip = http.Connection.RemoteIpAddress?.ToString();
        if (!string.IsNullOrEmpty(ip)) diag.Set("ClientIp", ip);
    };
});

app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseCors(CorsPolicyName);

// Rate limiting must run after CORS (so OPTIONS preflights succeed) but before
// auth so the global limiter can shed load before EF / Identity does work.
app.UseRateLimiter();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapAppHealthChecks();

app.Run();

public partial class Program { }
