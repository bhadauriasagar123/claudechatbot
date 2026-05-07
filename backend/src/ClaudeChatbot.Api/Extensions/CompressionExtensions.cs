using System.IO.Compression;
using Microsoft.AspNetCore.ResponseCompression;

namespace ClaudeChatbot.Api.Extensions;

public static class CompressionExtensions
{
    public static IServiceCollection AddAppResponseCompression(this IServiceCollection services)
    {
        services.AddResponseCompression(options =>
        {
            // Compressing over HTTP can enable BREACH-style attacks on authenticated
            // pages — but we're an API and cookies aren't used for auth (bearer tokens
            // are inert against this), so enabling it for HTTPS is fine.
            options.EnableForHttps = true;

            options.Providers.Add<BrotliCompressionProvider>();
            options.Providers.Add<GzipCompressionProvider>();

            // CRITICAL: don't compress text/event-stream — it adds Content-Length /
            // buffering behaviour that breaks live token-by-token streaming.
            options.MimeTypes = ResponseCompressionDefaults.MimeTypes
                .Concat(new[] { "application/problem+json" })
                .Where(m => !m.Equals("text/event-stream", StringComparison.OrdinalIgnoreCase));
        });

        services.Configure<BrotliCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);
        services.Configure<GzipCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);

        return services;
    }
}
