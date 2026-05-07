namespace ClaudeChatbot.Application.DTOs.Common;

public record ApiResponse<T>(
    bool Success,
    T? Data,
    string? Message = null,
    IReadOnlyList<string>? Errors = null)
{
    public static ApiResponse<T> Ok(T data, string? message = null) =>
        new(true, data, message, null);

    public static ApiResponse<T> Fail(string message, IReadOnlyList<string>? errors = null) =>
        new(false, default, message, errors);
}
