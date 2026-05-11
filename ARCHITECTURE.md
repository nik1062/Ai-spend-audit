# ARCHITECTURE.md

## System Diagram

```mermaid
graph TD
    A[User: Landing Page] --> B[Audit Form /audit]
    B --> C{Form State}
    C -->|Zustand + localStorage| C
    B --> D[POST /api/audit]
    D --> E[Audit Engine\nlib/audit-engine.ts]
    E --> F[Pricing Data\nlib/pricing.ts]
    E --> G[runAudit: per-tool logic\n+ overlap detection]
    G --> H[In-memory AuditStore\nMap<id, AuditResult>]
    D --> I[POST /api/summary\nAnthropic API]
    I --> J{API Key set?}
    J -->|Yes| K[claude-haiku-4-5\n~100 word summary]
    J -->|No| L[Template fallback]
    K --> H
    L --> H
    D --> M[auditId returned]
    M --> N[Results Page /results/id]
    N --> O[GET /api/audit?id=]
    O --> H
    N --> P[Lead Capture\nPOST /api/leads]
    P --> Q[In-memory leads array]
    P --> R[Resend email\nif API key set]
    N --> S[Shareable URL\nwith OG tags]
```

## Data Flow

1. **User inputs tools** on `/audit`. Each tool row has: toolId, planId, seats, monthlySpend. Zustand persists this to `localStorage` on every change.

2. **On submit**, the client POSTs `{ tools, teamSize, useCase, honeypot }` to `/api/audit`.

3. **Audit route** validates input, generates a nanoid, and calls `runAudit(input, id)`.

4. **`runAudit`** dispatches each tool to its dedicated audit function (`auditCursor`, `auditClaude`, etc.). Each function returns a `ToolAuditResult` with: current cost, recommendation type, savings, and reason. After individual audits, `detectOverlaps` runs across the full result set to flag redundant tools (e.g. Cursor + GitHub Copilot, Claude + ChatGPT).

5. **After audit**, the route calls `/api/summary` to generate an AI summary via Anthropic's Claude Haiku. Failures fall back to a template. The summary is merged into the result and stored in the in-memory Map.

6. **auditId is returned** to the client, which navigates to `/results/[id]`.

7. **Results page** fetches the audit via `GET /api/audit?id=`. OG meta tags are set with tool-level savings for shareable previews.

8. **Lead capture** POSTs email + optional fields to `/api/leads`. Sends a Resend confirmation email if the API key is configured.

## Why This Stack

**Next.js (App Router)** — Server components + API routes in one deployment. Vercel integration is seamless. The App Router colocation model keeps the audit API close to its page logic.

**TypeScript** — The audit engine has complex type hierarchies (ToolId unions, RecommendationType, confidence levels). Strict types prevent the most common class of bugs (wrong plan ID, wrong tool shape) that would silently produce wrong savings figures.

**Zustand** — Lighter than Redux, simpler than Context for this use case. The `persist` middleware handles localStorage with zero boilerplate.

**Tailwind** — Utility-first CSS with CSS variables for the design token system. No stylesheet parsing issues. Lighthouse-friendly (purged in production).

**Vitest** — Fast, zero-config, ESM-native. No babel transpilation step for tests. Works directly with the TypeScript source.

**No external database for MVP** — The in-memory Map means zero infrastructure dependencies for evaluation. The abstraction boundary is clean: `auditStore.set(id, result)` and `auditStore.get(id)` are the only two calls, trivially swappable.

## What Changes at 10k Audits/Day

| Component | Current | At Scale |
|-----------|---------|----------|
| Audit storage | `Map<string, object>` in memory | Supabase or Cloudflare D1 — swap the two lines in `/api/audit/route.ts` |
| Lead storage | Array in memory | Same DB table, with index on `email` and `createdAt` |
| Rate limiting | Honeypot only | Upstash Redis + `@upstash/ratelimit` (already installed) — 10 req/min per IP |
| AI summaries | Synchronous Anthropic call | Queue via Inngest or Upstash QStash — summary generates async, results page polls |
| Audit route | Single serverless function | Unchanged — Next.js serverless functions scale horizontally |
| OG images | Static default | `@vercel/og` to generate per-audit images with savings numbers |
| Analytics | None | PostHog event on `audit_completed`, `lead_captured`, `report_shared` |

The audit engine itself (`lib/audit-engine.ts`) is pure TypeScript with no I/O — it will never be a bottleneck.
