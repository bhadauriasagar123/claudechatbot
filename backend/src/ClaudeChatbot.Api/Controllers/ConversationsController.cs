using ClaudeChatbot.Api.Extensions;
using ClaudeChatbot.Application.Common.Interfaces.Services;
using ClaudeChatbot.Application.DTOs.Common;
using ClaudeChatbot.Application.DTOs.Conversations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace ClaudeChatbot.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/conversations")]
[EnableRateLimiting(RateLimitingExtensions.WritePolicy)]
public class ConversationsController : ControllerBase
{
    private readonly IConversationService _service;

    public ConversationsController(IConversationService service) => _service = service;

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<ConversationDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<PagedResult<ConversationDto>>>> List(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var result = await _service.ListAsync(page, pageSize, ct);
        return Ok(ApiResponse<PagedResult<ConversationDto>>.Ok(result));
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<ConversationDetailDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<ConversationDetailDto>>> Get(
        Guid id,
        CancellationToken ct)
    {
        var detail = await _service.GetByIdAsync(id, ct);
        return Ok(ApiResponse<ConversationDetailDto>.Ok(detail));
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<ConversationDto>), StatusCodes.Status201Created)]
    public async Task<ActionResult<ApiResponse<ConversationDto>>> Create(
        [FromBody] CreateConversationRequest request,
        CancellationToken ct)
    {
        var created = await _service.CreateAsync(request, ct);
        return CreatedAtAction(
            nameof(Get),
            new { id = created.Id },
            ApiResponse<ConversationDto>.Ok(created, "Conversation created."));
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<ConversationDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<ConversationDto>>> Update(
        Guid id,
        [FromBody] UpdateConversationRequest request,
        CancellationToken ct)
    {
        var updated = await _service.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<ConversationDto>.Ok(updated));
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await _service.DeleteAsync(id, ct);
        return NoContent();
    }
}
