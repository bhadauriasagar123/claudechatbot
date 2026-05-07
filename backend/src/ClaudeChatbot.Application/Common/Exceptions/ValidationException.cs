namespace ClaudeChatbot.Application.Common.Exceptions;

public class ValidationException : AppException
{
    public ValidationException(IReadOnlyList<string> errors)
        : base("One or more validation errors occurred.", 400, errors) { }

    public ValidationException(string error)
        : base("One or more validation errors occurred.", 400, new[] { error }) { }
}
