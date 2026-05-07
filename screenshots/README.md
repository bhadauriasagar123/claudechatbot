# Screenshots (portfolio assets)

Drop marketing-quality captures here so your README, LinkedIn, or PDF deck stays polished without hunting through Downloads folders.

## Suggested files

| Filename | What to capture |
|----------|-----------------|
| `01-landing-light.png` | Landing hero + faux chat preview (light theme). |
| `02-landing-dark.png` | Same viewport in dark mode (`ThemeToggle`). |
| `03-dashboard-stream.png` | `/dashboard` mid-stream with visible assistant tokens + sidebar list. |
| `04-markdown-thread.png` | Open **Markdown & tables in chat** seeded conversation — shows GFM table rendering. |
| `05-mobile-drawer.png` | Narrow viewport: sidebar drawer open over chat (responsive polish). |
| `06-swagger.png` | `/swagger` with JWT authorize filled (optional — proves API surface). |

## Capture checklist

1. Run **Postgres** + **backend** + **frontend** (`SETUP.md`).
2. Sign in as **`demo@portfolio.demo`** / **`DemoPass123`**.
3. Use browser zoom **100%**, hide bookmarks bar, prefer **1440×900** or **1920×1080** viewport.
4. macOS: **⇧⌘4** region screenshot · Windows: **Win+Shift+S**.
5. Compress PNGs (e.g. `pngquant`, TinyPNG) before committing if files exceed ~400 KB each.

## Git

Commit images only if you are comfortable with binary blobs in history. Otherwise keep screenshots local and reference them from PDFs or external hosting.

For GitHub README embedding:

```markdown
![Landing](./screenshots/01-landing-dark.png)
```
