using ClaudeChatbot.Domain.Entities;
using ClaudeChatbot.Domain.Enums;
using ClaudeChatbot.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ClaudeChatbot.Infrastructure.Persistence;

/// <summary>
/// Idempotent seed for portfolio demos: one demo account plus realistic
/// conversations and messages (markdown-heavy) so reviewers see data instantly.
/// </summary>
public static class PortfolioDemoSeeder
{
    /// <summary>
    /// Stable conversation id — if this row exists, the entire demo dataset is assumed seeded.
    /// </summary>
    public static readonly Guid WelcomeConversationId =
        Guid.Parse("a1e8f3c2-6b4d-4e9f-8c1d-2e7b9f4a6d50");

    public static async Task TrySeedAsync(
        IServiceProvider services,
        IConfiguration configuration,
        CancellationToken cancellationToken = default)
    {
        if (!configuration.GetValue("PortfolioDemo:SeedOnStartup", false))
            return;

        var logger = services.GetRequiredService<ILoggerFactory>()
            .CreateLogger(nameof(PortfolioDemoSeeder));

        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

        if (!await db.Database.CanConnectAsync(cancellationToken))
        {
            logger.LogWarning("Portfolio demo seed skipped — database unreachable.");
            return;
        }

        if (await db.Conversations.AsNoTracking().AnyAsync(c => c.Id == WelcomeConversationId, cancellationToken))
        {
            logger.LogInformation("Portfolio demo data already present — skipping seed.");
            return;
        }

        var email = configuration["PortfolioDemo:DemoEmail"] ?? "demo@portfolio.demo";
        var password = configuration["PortfolioDemo:DemoPassword"] ?? "DemoPass123";
        var displayName = configuration["PortfolioDemo:DemoDisplayName"] ?? "Portfolio Demo";

        var demoUser = await userManager.FindByEmailAsync(email);
        if (demoUser is null)
        {
            demoUser = new ApplicationUser
            {
                Id = Guid.Parse("b2d9e4f1-7c5e-5f0a-9d2e-3f8c0a5b7e61"),
                Email = email,
                UserName = email,
                EmailConfirmed = true,
                DisplayName = displayName,
                CreatedAt = DateTime.UtcNow.AddDays(-14),
            };

            var create = await userManager.CreateAsync(demoUser, password);
            if (!create.Succeeded)
            {
                logger.LogError(
                    "Portfolio demo user creation failed: {Errors}",
                    string.Join("; ", create.Errors.Select(e => e.Description)));
                return;
            }

            logger.LogInformation("Created portfolio demo user {Email}.", email);
        }

        var uid = demoUser.Id;
        var baseTime = DateTime.UtcNow.AddDays(-7);

        var conversations = BuildDemoConversations(uid, baseTime);

        await db.Conversations.AddRangeAsync(conversations, cancellationToken);
        await db.SaveChangesAsync(cancellationToken);

        logger.LogInformation(
            "Portfolio demo seeded {ConversationCount} conversations for {Email}.",
            conversations.Count,
            email);
    }

    private static List<Conversation> BuildDemoConversations(Guid userId, DateTime anchorUtc)
    {
        var convos = new List<Conversation>();

        // --- 1. Welcome thread (marker id) ---
        var cWelcome = new Conversation
        {
            Id = WelcomeConversationId,
            UserId = userId,
            Title = "Portfolio demo · Welcome",
            Model = "gpt-4o-mini",
            SystemPrompt =
                "You are a concise, friendly assistant helping a reviewer explore this portfolio project.",
            CreatedAt = anchorUtc,
            UpdatedAt = anchorUtc.AddMinutes(12),
            Messages =
            [
                Msg(WelcomeConversationId, MessageRole.User, anchorUtc,
                    "Give me a quick tour of what this repo demonstrates — bullets only."),
                Msg(WelcomeConversationId, MessageRole.Assistant, anchorUtc.AddMinutes(1),
                    """
                    Here's what this **full-stack AI chat** template showcases:

                    - **Next.js 16** dashboard with streaming tokens, markdown rendering, and a polished SaaS UI.
                    - **ASP.NET Core 9** API with Clean Architecture, JWT auth, rate limiting, and SSE chat streaming.
                    - **PostgreSQL + EF Core** for persisted conversations and ASP.NET Identity users.
                    - **OpenAI** integration with configurable models, token limits, and usage-aware persistence.

                    Try signing in with the demo account from the README and open another seeded thread — each one highlights a different capability.
                    """
                    , 120, 380),
            ],
        };
        convos.Add(cWelcome);

        // --- 2. Architecture deep-dive ---
        var cArchId = Guid.Parse("c3ea075b-8d6f-52b1-ae3f-409172b68c72");
        convos.Add(new Conversation
        {
            Id = cArchId,
            UserId = userId,
            Title = "Clean Architecture layers",
            Model = "gpt-4o-mini",
            CreatedAt = anchorUtc.AddDays(1),
            UpdatedAt = anchorUtc.AddDays(1).AddMinutes(25),
            Messages =
            [
                Msg(cArchId, MessageRole.User, anchorUtc.AddDays(1),
                    "Explain how Domain / Application / Infrastructure / Api depend on each other in one paragraph."),
                Msg(cArchId, MessageRole.Assistant, anchorUtc.AddDays(1).AddMinutes(2),
                    """
                    **Domain** holds entities and enums with zero framework references.
                    **Application** defines DTOs, service interfaces, and exceptions — it depends only on Domain.
                    **Infrastructure** implements repositories, EF Core, Identity, JWT, and OpenAI — it references Application (not Api).
                    **Api** wires middleware, controllers, and DI; it references Application + Infrastructure.
                    That inward-pointing dependency graph keeps business rules testable and deployments predictable.
                    """
                    , 95, 260),
            ],
        });

        // --- 3. Markdown / tables sample ---
        var cMdId = Guid.Parse("d4fb186c-9e70-63c2-bf40-51a283c79d83");
        convos.Add(new Conversation
        {
            Id = cMdId,
            UserId = userId,
            Title = "Markdown & tables in chat",
            Model = "gpt-4o-mini",
            CreatedAt = anchorUtc.AddDays(2),
            UpdatedAt = anchorUtc.AddDays(2).AddMinutes(8),
            Messages =
            [
                Msg(cMdId, MessageRole.User, anchorUtc.AddDays(2),
                    "Show a tiny comparison table of JWT vs session cookies for SPAs."),
                Msg(cMdId, MessageRole.Assistant, anchorUtc.AddDays(2).AddMinutes(3),
                    """
                    | Approach | Pros | Cons |
                    |----------|------|------|
                    | **JWT (Bearer)** | Stateless API scaling; works great with SSE `fetch` | Must protect against XSS stealing tokens |
                    | **HttpOnly cookie** | Not readable from JS; CSRF needs mitigation | Sticky sessions / rotation complexity |

                    This project uses **Bearer JWTs** stored client-side for the demo — swap to cookies if you harden for production.
                    """
                    , 88, 310),
            ],
        });

        // --- 4. Product / SaaS copy ---
        var cPitchId = Guid.Parse("e5ac297d-af81-74d3-ca51-62b394d80e94");
        convos.Add(new Conversation
        {
            Id = cPitchId,
            UserId = userId,
            Title = "Elevator pitch · AI workspace",
            Model = "gpt-4o-mini",
            CreatedAt = anchorUtc.AddDays(3),
            UpdatedAt = anchorUtc.AddDays(3).AddMinutes(15),
            Messages =
            [
                Msg(cPitchId, MessageRole.User, anchorUtc.AddDays(3),
                    "Draft a 2-sentence investor pitch for an AI workspace aimed at small product teams."),
                Msg(cPitchId, MessageRole.Assistant, anchorUtc.AddDays(3).AddMinutes(4),
                    """
                    **Sentence 1:** Product teams lose velocity bouncing between docs, tickets, and chat — we unify context-aware AI assistance inside the tools they already use.
                    **Sentence 2:** Our streaming-first architecture delivers sub-second answers with enterprise-grade auth and audit trails, so teams ship features instead of wiring glue code.

                    > _Tip:_ Pair this pitch with the live dashboard screenshot in `/screenshots`.
                    """
                    , 72, 290),
            ],
        });

        return convos;
    }

    private static Message Msg(
        Guid conversationId,
        MessageRole role,
        DateTime createdAt,
        string content,
        int? promptTok = null,
        int? completionTok = null)
    {
        return new Message
        {
            Id = Guid.NewGuid(),
            ConversationId = conversationId,
            Role = role,
            Content = content,
            CreatedAt = createdAt,
            PromptTokens = promptTok,
            CompletionTokens = completionTok,
        };
    }
}
