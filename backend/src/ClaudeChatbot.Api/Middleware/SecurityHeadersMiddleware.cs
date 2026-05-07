namespace ClaudeChatbot.Api.Middleware;

/// <summary>
/// Sets the standard set of security response headers on every API response.
///
/// We're an API (no HTML), so headers like Content-Security-Policy that target
/// browsers rendering content are minimal — but `X-Content-Type-Options` and
/// `X-Frame-Options` still matter for any error pages a browser might inadvertently
/// render, and `Referrer-Policy` shapes leaked referrer headers in fetch chains.
/// </summary>
public class SecurityHeadersMiddleware
{
    private readonly RequestDelegate _next;
    private readonly bool _enableHsts;

    public SecurityHeadersMiddleware(RequestDelegate next, IWebHostEnvironment env)
    {
        _next = next;
        // HSTS only makes sense over HTTPS, and a long max-age in dev locks browsers
        // out of `http://localhost` for months — so production-only.
        _enableHsts = !env.IsDevelopment();
    }

    public Task InvokeAsync(HttpContext context)
    {
        var headers = context.Response.Headers;

        context.Response.OnStarting(() =>
        {
            headers["X-Content-Type-Options"] = "nosniff";
            headers["X-Frame-Options"] = "DENY";
            headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
            headers["Permissions-Policy"] =
                "accelerometer=(), camera=(), geolocation=(), gyroscope=(), microphone=(), payment=(), usb=()";
            headers["Cross-Origin-Resource-Policy"] = "same-site";

            if (_enableHsts)
            {
                // 1 year, include subdomains, preload-eligible.
                headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload";
            }

            // ASP.NET Core emits `Server: Kestrel` by default — leak less.
            headers.Remove("Server");
            headers.Remove("X-Powered-By");

            return Task.CompletedTask;
        });

        return _next(context);
    }
}
