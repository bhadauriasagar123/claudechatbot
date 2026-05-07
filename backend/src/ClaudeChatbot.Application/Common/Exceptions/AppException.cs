namespace ClaudeChatbot.Application.Common.Exceptions;

public class AppException : Exception
{
    public int StatusCode { get; }

    public IReadOnlyList<string>? Errors { get; }

    public AppException(string message, int statusCode = 400, IReadOnlyList<string>? errors = null)
        : base(message)
    {
        StatusCode = statusCode;
        Errors = errors;
    }
}
