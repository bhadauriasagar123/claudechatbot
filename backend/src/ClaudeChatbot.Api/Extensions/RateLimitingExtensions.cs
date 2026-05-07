using System.Security.Claims;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

namespace ClaudeChatbot.Api.Extensions;

/// <summary>
/// Centralised rate-limiting policies.
///
/// Three named policies cover the typical attack surfaces:
///   - <see cref="AuthPolicy"/>    — login/register hammered from a single IP.
///   - <see cref="WritePolicy"/>   — authenticated users churning conversation CRUD.
///   - <see cref="StreamPolicy"/>  — concurrent open SSE streams per user.
///
/// Plus a permissive global fallback so unrelated endpoints aren't unbounded.
///
/// Anonymous traffic is partitioned by IP, authenticated traffic by user id —
/// this prevents users behind a shared NAT from drowning each other out, and
/// keeps abuse from a single account contained.
/// </summary>
public static class RateLimitingExtensions
{
    public const string AuthPolicy = "auth";
    public const string WritePolicy = "user-write";
    public const string StreamPolicy = "user-stream";

    public static IServiceCollection AddAppRateLimiting(this IServiceCollection services)
    {
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

            options.OnRejected = async (ctx, ct) =>
            {
                var logger = ctx.HttpContext.RequestServices
                    .GetRequiredService<ILoggerFactory>()
                    .CreateLogger("RateLimiter");

                if (ctx.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retry))
                {
                    ctx.HttpContext.Response.Headers.RetryAfter =
                        ((int)retry.TotalSeconds).ToString();
                }

                logger.LogWarning(
                    "Rate-limited {Method} {Path} for partition {Partition}",
                    ctx.HttpContext.Request.Method,
                    ctx.HttpContext.Request.Path,
                    ResolvePartition(ctx.HttpContext));

                await ctx.HttpContext.Response.WriteAsJsonAsync(new
                {
                    type = "https://tools.ietf.org/html/rfc6585#section-4",
                    title = "Too many requests",
                    status = 429,
                    detail = "You're sending requests too quickly. Please try again shortly."
                }, ct);
            };

            // Anonymous: 10 attempts / minute / IP.
            // Login + register are the brute-force surface; this still allows
            // a real user to retry after a typo without being locked out.
            options.AddPolicy(AuthPolicy, ctx =>
                RateLimitPartition.GetFixedWindowLimiter(
                    partitionKey: ResolveIp(ctx),
                    factory: _ => new FixedWindowRateLimiterOptions
                    {
                        Window = TimeSpan.FromMinutes(1),
                        PermitLimit = 10,
                        QueueLimit = 0,
                        AutoReplenishment = true,
                    }));

            // Authenticated CRUD: 120 / minute / user with a small queue.
            options.AddPolicy(WritePolicy, ctx =>
                RateLimitPartition.GetFixedWindowLimiter(
                    partitionKey: ResolvePartition(ctx),
                    factory: _ => new FixedWindowRateLimiterOptions
                    {
                        Window = TimeSpan.FromMinutes(1),
                        PermitLimit = 120,
                        QueueLimit = 10,
                        QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                        AutoReplenishment = true,
                    }));

            // SSE streams: at most 3 concurrent per user (concurrency, not rate)
            // — open streams hold a connection, so this prevents a single
            // account from saturating the pool.
            options.AddPolicy(StreamPolicy, ctx =>
                RateLimitPartition.GetConcurrencyLimiter(
                    partitionKey: ResolvePartition(ctx),
                    factory: _ => new ConcurrencyLimiterOptions
                    {
                        PermitLimit = 3,
                        QueueLimit = 0,
                    }));

            // Permissive global fallback per IP so nothing is unbounded.
            options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(ctx =>
                RateLimitPartition.GetTokenBucketLimiter(
                    partitionKey: ResolveIp(ctx),
                    factory: _ => new TokenBucketRateLimiterOptions
                    {
                        TokenLimit = 200,
                        TokensPerPeriod = 200,
                        ReplenishmentPeriod = TimeSpan.FromMinutes(1),
                        QueueLimit = 0,
                        AutoReplenishment = true,
                    }));
        });

        return services;
    }

    private static string ResolvePartition(HttpContext ctx)
    {
        var userId = ctx.User?.FindFirstValue(ClaimTypes.NameIdentifier);
        return !string.IsNullOrEmpty(userId)
            ? $"user:{userId}"
            : ResolveIp(ctx);
    }

    private static string ResolveIp(HttpContext ctx) =>
        $"ip:{ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown"}";
}
