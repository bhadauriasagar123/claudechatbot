using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Runtime.CompilerServices;
using System.Text.Json;
using System.Text.Json.Serialization;
using ClaudeChatbot.Application.Common.Exceptions;
using ClaudeChatbot.Application.Common.Interfaces.Services;
using ClaudeChatbot.Domain.Enums;
using ClaudeChatbot.Infrastructure.Options;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace ClaudeChatbot.Infrastructure.Services;

/// <summary>
/// Streaming OpenAI Chat Completions client. Hardened for production:
///  - API key sourced from <see cref="OpenAiOptions"/> (env vars / user secrets).
///  - Granular error mapping: 401, 429, 5xx, network, timeout.
///  - Token / temperature controls from configuration.
///  - SSE parsing without external dependencies.
///  - Emits content deltas + final usage report from stream_options.include_usage.
/// </summary>
public class OpenAiService : IOpenAiService
{
    private readonly HttpClient _http;
    private readonly OpenAiOptions _options;
    private readonly ILogger<OpenAiService> _logger;

    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web)
    {
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    public OpenAiService(HttpClient http, IOptions<OpenAiOptions> options, ILogger<OpenAiService> logger)
    {
        _options = options.Value;
        _logger = logger;
        _http = http;
        ConfigureHttpClient();
    }

    private void ConfigureHttpClient()
    {
        if (_http.BaseAddress is null)
            _http.BaseAddress = new Uri(_options.BaseUrl);

        if (!string.IsNullOrWhiteSpace(_options.ApiKey) &&
            _http.DefaultRequestHeaders.Authorization is null)
        {
            _http.DefaultRequestHeaders.Authorization =
                new AuthenticationHeaderValue("Bearer", _options.ApiKey);
        }

        if (!string.IsNullOrWhiteSpace(_options.Organization) &&
            !_http.DefaultRequestHeaders.Contains("OpenAI-Organization"))
        {
            _http.DefaultRequestHeaders.Add("OpenAI-Organization", _options.Organization);
        }

        _http.Timeout = TimeSpan.FromSeconds(_options.RequestTimeoutSeconds);
    }

    public async IAsyncEnumerable<OpenAiStreamEvent> StreamChatAsync(
        string model,
        IReadOnlyList<OpenAiChatMessage> messages,
        [EnumeratorCancellation] CancellationToken ct = default)
    {
        ValidateConfiguration(messages);

        var payload = new ChatCompletionRequest(
            Model: string.IsNullOrWhiteSpace(model) ? _options.DefaultModel : model,
            Messages: messages.Select(m => new ChatCompletionMessage(MapRole(m.Role), m.Content)).ToArray(),
            Stream: true,
            StreamOptions: new ChatCompletionStreamOptions(IncludeUsage: true),
            Temperature: _options.Temperature,
            MaxCompletionTokens: _options.MaxOutputTokens);

        using var req = new HttpRequestMessage(HttpMethod.Post, "chat/completions")
        {
            Content = JsonContent.Create(payload, options: JsonOpts)
        };
        req.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("text/event-stream"));

        HttpResponseMessage resp;
        try
        {
            resp = await _http.SendAsync(req, HttpCompletionOption.ResponseHeadersRead, ct);
        }
        catch (TaskCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new AppException("OpenAI request timed out.", 504);
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Network error contacting OpenAI.");
            throw new AppException("Unable to reach OpenAI service.", 502);
        }

        await using var stream = await EnsureSuccessOrThrowAsync(resp, ct);
        using var reader = new StreamReader(stream);

        while (!reader.EndOfStream)
        {
            ct.ThrowIfCancellationRequested();
            var line = await reader.ReadLineAsync(ct);
            if (string.IsNullOrEmpty(line)) continue;
            if (!line.StartsWith("data:", StringComparison.Ordinal)) continue;

            var data = line[5..].Trim();
            if (data is "[DONE]") yield break;
            if (string.IsNullOrEmpty(data)) continue;

            ChatCompletionStreamResponse? chunk;
            try
            {
                chunk = JsonSerializer.Deserialize<ChatCompletionStreamResponse>(data, JsonOpts);
            }
            catch (JsonException ex)
            {
                _logger.LogWarning(ex, "Failed to parse OpenAI SSE chunk: {Data}", data);
                continue;
            }
            if (chunk is null) continue;

            var choice = chunk.Choices?.FirstOrDefault();
            if (choice?.Delta?.Content is { Length: > 0 } delta)
                yield return new OpenAiContentDelta(delta);

            if (choice?.FinishReason is not null)
                yield return new OpenAiCompleted(choice.FinishReason);

            if (chunk.Usage is { } usage)
                yield return new OpenAiUsageReport(usage.PromptTokens, usage.CompletionTokens);
        }
    }

    private void ValidateConfiguration(IReadOnlyList<OpenAiChatMessage> messages)
    {
        if (string.IsNullOrWhiteSpace(_options.ApiKey))
            throw new AppException("OpenAI API key is not configured.", 500);

        if (messages is null || messages.Count == 0)
            throw new ValidationException("At least one message is required.");
    }

    private async Task<Stream> EnsureSuccessOrThrowAsync(HttpResponseMessage resp, CancellationToken ct)
    {
        if (resp.IsSuccessStatusCode)
            return await resp.Content.ReadAsStreamAsync(ct);

        var body = await SafelyReadBodyAsync(resp, ct);
        var status = (int)resp.StatusCode;

        var (mappedStatus, message) = resp.StatusCode switch
        {
            HttpStatusCode.Unauthorized   => (502, "OpenAI rejected the API key."),
            HttpStatusCode.Forbidden      => (502, "OpenAI denied access for this key/organization."),
            HttpStatusCode.TooManyRequests => (429, "OpenAI rate limit reached. Please retry shortly."),
            HttpStatusCode.RequestTimeout => (504, "OpenAI request timed out."),
            >= HttpStatusCode.InternalServerError => (502, "OpenAI service is temporarily unavailable."),
            _ => (502, $"OpenAI returned HTTP {status}.")
        };

        _logger.LogError("OpenAI request failed: {Status} {Body}", status, body);
        throw new AppException(message, mappedStatus);
    }

    private static async Task<string> SafelyReadBodyAsync(HttpResponseMessage resp, CancellationToken ct)
    {
        try { return await resp.Content.ReadAsStringAsync(ct); }
        catch { return "<unreadable>"; }
    }

    private static string MapRole(MessageRole role) => role switch
    {
        MessageRole.System => "system",
        MessageRole.User => "user",
        MessageRole.Assistant => "assistant",
        _ => "user"
    };

    private record ChatCompletionRequest(
        [property: JsonPropertyName("model")] string Model,
        [property: JsonPropertyName("messages")] ChatCompletionMessage[] Messages,
        [property: JsonPropertyName("stream")] bool Stream,
        [property: JsonPropertyName("stream_options")] ChatCompletionStreamOptions StreamOptions,
        [property: JsonPropertyName("temperature")] double Temperature,
        [property: JsonPropertyName("max_completion_tokens")] int MaxCompletionTokens);

    private record ChatCompletionStreamOptions(
        [property: JsonPropertyName("include_usage")] bool IncludeUsage);

    private record ChatCompletionMessage(
        [property: JsonPropertyName("role")] string Role,
        [property: JsonPropertyName("content")] string Content);

    private record ChatCompletionStreamResponse(
        [property: JsonPropertyName("choices")] ChatCompletionChoice[]? Choices,
        [property: JsonPropertyName("usage")] ChatCompletionUsage? Usage);

    private record ChatCompletionChoice(
        [property: JsonPropertyName("delta")] ChatCompletionDelta? Delta,
        [property: JsonPropertyName("finish_reason")] string? FinishReason);

    private record ChatCompletionDelta(
        [property: JsonPropertyName("role")] string? Role,
        [property: JsonPropertyName("content")] string? Content);

    private record ChatCompletionUsage(
        [property: JsonPropertyName("prompt_tokens")] int PromptTokens,
        [property: JsonPropertyName("completion_tokens")] int CompletionTokens,
        [property: JsonPropertyName("total_tokens")] int TotalTokens);
}
