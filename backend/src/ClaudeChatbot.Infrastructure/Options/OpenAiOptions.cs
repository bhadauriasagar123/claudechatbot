using System.ComponentModel.DataAnnotations;

namespace ClaudeChatbot.Infrastructure.Options;

public class OpenAiOptions
{
    public const string SectionName = "OpenAi";

    [Required]
    public string ApiKey { get; set; } = string.Empty;

    public string BaseUrl { get; set; } = "https://api.openai.com/v1/";

    public string DefaultModel { get; set; } = "gpt-4o-mini";

    [Range(1, 200)]
    public int MaxHistoryMessages { get; set; } = 30;

    [Range(16, 32_000)]
    public int MaxOutputTokens { get; set; } = 1024;

    [Range(0.0, 2.0)]
    public double Temperature { get; set; } = 0.7;

    [Range(5, 600)]
    public int RequestTimeoutSeconds { get; set; } = 120;

    public string? Organization { get; set; }
}
