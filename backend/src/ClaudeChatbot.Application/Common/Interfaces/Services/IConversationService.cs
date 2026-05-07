using ClaudeChatbot.Application.DTOs.Common;
using ClaudeChatbot.Application.DTOs.Conversations;

namespace ClaudeChatbot.Application.Common.Interfaces.Services;

public interface IConversationService
{
    Task<PagedResult<ConversationDto>> ListAsync(int page, int pageSize, CancellationToken ct = default);

    Task<ConversationDetailDto> GetByIdAsync(Guid id, CancellationToken ct = default);

    Task<ConversationDto> CreateAsync(CreateConversationRequest request, CancellationToken ct = default);

    Task<ConversationDto> UpdateAsync(Guid id, UpdateConversationRequest request, CancellationToken ct = default);

    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
