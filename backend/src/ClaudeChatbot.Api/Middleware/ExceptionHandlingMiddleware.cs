using System.Data.Common;
using System.Text.Json;
using ClaudeChatbot.Application.Common.Exceptions;
using Microsoft.AspNetCore.Mvc;

namespace ClaudeChatbot.Api.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;
    private readonly IHostEnvironment _env;

    private static readonly JsonSerializerOptions JsonOpts =
        new(JsonSerializerDefaults.Web);

    public ExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<ExceptionHandlingMiddleware> logger,
        IHostEnvironment env)
    {
        _next = next;
        _logger = logger;
        _env = env;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleAsync(context, ex);
        }
    }

    private async Task HandleAsync(HttpContext ctx, Exception ex)
    {
        if (ctx.Response.HasStarted)
        {
            _logger.LogWarning(ex, "Unhandled exception after response started; cannot rewrite response.");
            return;
        }

        var (status, title, detail) = ex switch
        {
            ValidationException v => (StatusCodes.Status400BadRequest, "Validation failed", v.Message),
            UnauthorizedException u => (StatusCodes.Status401Unauthorized, "Unauthorized", u.Message),
            NotFoundException n => (StatusCodes.Status404NotFound, "Not found", n.Message),
            AppException app => (app.StatusCode, "Request failed", app.Message),
            OperationCanceledException => (499, "Client closed request", "The request was cancelled."),
            DbException dbEx => (
                StatusCodes.Status503ServiceUnavailable,
                "Database error",
                _env.IsDevelopment()
                    ? dbEx.Message
                    : "Cannot reach PostgreSQL or the schema is missing. On Railway set ConnectionStrings__Postgres (often append ;SSL Mode=Require;Trust Server Certificate=true), enable Deployment__ApplyMigrationsOnStartup=true for the first deploy, then read the API service logs."),
            _ => (
                StatusCodes.Status500InternalServerError,
                "Internal server error",
                _env.IsDevelopment() ? ex.Message : "An error occurred.")
        };

        if (status >= 500)
            _logger.LogError(ex, "Unhandled error: {Message}", ex.Message);
        else
            _logger.LogWarning(ex, "Handled error: {Message}", ex.Message);

        var problem = new ProblemDetails
        {
            Status = status,
            Title = title,
            Detail = detail,
            Instance = ctx.Request.Path
        };

        if (ex is AppException appEx && appEx.Errors is { Count: > 0 } errs)
            problem.Extensions["errors"] = errs;

        if (_env.IsDevelopment() && status >= 500)
            problem.Extensions["stackTrace"] = ex.StackTrace;

        ctx.Response.StatusCode = status;
        ctx.Response.ContentType = "application/problem+json";
        await ctx.Response.WriteAsync(JsonSerializer.Serialize(problem, JsonOpts));
    }
}
