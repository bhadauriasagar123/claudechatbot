using System.Text.Json;
using ClaudeChatbot.Api.Extensions;
using ClaudeChatbot.Application.Common.Exceptions;
using ClaudeChatbot.Application.Common.Interfaces.Services;
using ClaudeChatbot.Application.DTOs.Chat;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Net.Http.Headers;

namespace ClaudeChatbot.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/chat")]
[EnableRateLimiting(RateLimitingExtensions.StreamPolicy)]
public class ChatController : ControllerBase
{
    private readonly IChatService _chat;
    private readonly ILogger<ChatController> _logger;

    private static readonly JsonSerializerOptions JsonOpts =
        new(JsonSerializerDefaults.Web);

    public ChatController(IChatService chat, ILogger<ChatController> logger)
    {
        _chat = chat;
        _logger = logger;
    }

    /// <summary>
    /// Streams the assistant's reply via Server-Sent Events.
    /// Each event line is `data: {json}\n\n`. The final event is `data: [DONE]\n\n`.
    /// </summary>
    [HttpPost("stream")]
    [Produces("text/event-stream")]
    public async Task Stream(
        [FromBody] SendMessageRequest request,
        CancellationToken ct)
    {
        Response.StatusCode = StatusCodes.Status200OK;
        Response.Headers[HeaderNames.ContentType] = "text/event-stream";
        Response.Headers[HeaderNames.CacheControl] = "no-cache";
        Response.Headers[HeaderNames.Pragma] = "no-cache";
        Response.Headers["X-Accel-Buffering"] = "no";

        await Response.Body.FlushAsync(ct);

        try
        {
            await foreach (var chunk in _chat.StreamReplyAsync(request, ct).WithCancellation(ct))
            {
                await WriteEventAsync(chunk, ct);
            }
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            _logger.LogInformation("Chat stream cancelled by client.");
        }
        catch (AppException ex)
        {
            _logger.LogWarning(ex, "Handled error during chat stream.");
            await WriteEventAsync(
                new ChatStreamChunk(Guid.Empty, null, "error", Error: ex.Message),
                ct);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled error during chat stream.");
            await WriteEventAsync(
                new ChatStreamChunk(Guid.Empty, null, "error", Error: "Internal error during streaming."),
                ct);
        }
        finally
        {
            await Response.WriteAsync("data: [DONE]\n\n", ct);
            await Response.Body.FlushAsync(ct);
        }
    }

    private async Task WriteEventAsync(ChatStreamChunk chunk, CancellationToken ct)
    {
        var json = JsonSerializer.Serialize(chunk, JsonOpts);
        await Response.WriteAsync($"data: {json}\n\n", ct);
        await Response.Body.FlushAsync(ct);
    }
}
