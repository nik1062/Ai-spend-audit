# DEVLOG.md

## Day 1 — 2026-05-05

**Hours worked:** 4

**What I did:**
Read the brief three times. Identified the key risk: the audit engine's reasoning needs to be defensible to a finance person — that's harder than it sounds. Spent an hour mapping out every tool and every plan edge case before writing a line of code. Set up the Next.js project with TypeScript and Tailwind. Drafted `lib/pricing.ts` with all 8 tools and their current plans, cross-referenced against official pricing pages. Stubbed out the audit engine structure.

**What I learned:**
GitHub Copilot's pricing is more nuanced than I expected — Individual vs Business vs Enterprise isn't just about seat count, it's about what policy controls matter. This needs to be reflected in the reasoning, not just the math.

**Blockers / what I'm stuck on:**
Gemini's pricing is confusing — "Google One AI Premium" is the consumer plan, but "Gemini for Workspace" is a separate SKU. Need to verify both tomorrow.

**Plan for tomorrow:**
Implement the full audit engine with per-tool logic and overlap detection. Write tests in parallel so I don't ship broken reasoning.

---

## Day 2 — 2026-05-06

**Hours worked:** 6

**What I did:**
Built the complete audit engine (`lib/audit-engine.ts`). Each tool has its own audit function with explicit reasoning tied to pricing data. Added overlap detection as a post-processing pass — this catches the "paying for both Cursor and GitHub Copilot" case that no single-tool audit can see. Wrote 11 tests in Vitest covering all 8 tools plus overlap and savings rollup. All pass. Fixed a bug where the overlap detection was mutating the wrong array index.

**What I learned:**
The overlap detection logic is more subtle than I thought. When two coding IDEs are both "optimal" individually, the cheaper one should get flagged — but the sort order matters. Had to be careful not to flag the *more expensive* one as redundant, which would give misleading savings math.

**Blockers / what I'm stuck on:**
The API tool audit (Anthropic API, OpenAI API) is inherently harder to reason about — usage varies wildly. Settled on a heuristic: if API spend is >$30/person/month, a seat plan is probably cheaper. This isn't always true (batch workloads are legitimately high) but it's the right default.

**Plan for tomorrow:**
Build the frontend — landing page, audit form, results page. Focus on the results page visual quality since that's what gets screenshotted.

---

## Day 3 — 2026-05-07

**Hours worked:** 7

**What I did:**
Built all three pages: landing, audit form, results. Implemented the Zustand store with `persist` middleware — form state survives page refreshes as required. Built the lead capture component with validation and the Credex promo section that appears conditionally on >$500/mo savings. Spent 2 hours on the results page visual design — the savings hero number needs to be immediately readable. Added the honeypot field (invisible `input[name="website"]`) for basic bot protection.

**What I learned:**
Conditional rendering in Next.js App Router is tricky for the savings category logic — had to be careful about hydration mismatches when the page is server-rendered but the data fetches client-side. Ended up making the results page fully client-side fetched to avoid this.

**Blockers / what I'm stuck on:**
The `use(params)` pattern for dynamic routes in Next.js 15 is different from what I'm used to. Params are now a Promise — needs `use()` from React to unwrap.

**Plan for tomorrow:**
Build the API routes. Add AI summary integration with Anthropic. Set up the share URL with OG tags.

---

## Day 4 — 2026-05-08

**Hours worked:** 5

**What I did:**
Built all three API routes: `/api/audit`, `/api/summary`, `/api/leads`. The summary route calls Anthropic Claude Haiku with a carefully crafted prompt (see PROMPTS.md) and falls back to a template if the API key is missing or the request fails. The prompt was the hardest part — first draft produced generic summaries that sounded like marketing copy. Rewrote it with explicit CFO persona and "reference specific tools and numbers" instruction. Implemented the Resend email in `/api/leads`. Added the shareable URL component to the results page.

**What I learned:**
Anthropic's API errors are well-structured but you need to catch both network errors and API-level errors (400, 429, 500) separately. Wrapped everything in try/catch and tested the fallback manually by using a bad API key.

**Blockers / what I'm stuck on:**
OG image generation for per-audit URLs requires `@vercel/og` or a static image. Went with a static default OG image for MVP and noted the dynamic version in ARCHITECTURE.md as a scale upgrade.

**Plan for tomorrow:**
User interviews — reached out to 5 founders. Need 3 confirmed conversations. Also: .env.example, CI workflow, final polish.

---

## Day 5 — 2026-05-09

**Hours worked:** 5

**What I did:**
Conducted 2 of 3 user interviews (notes in USER_INTERVIEWS.md). One was a 15-minute Zoom with a founder whose team is on ChatGPT Team + Cursor Pro — he had no idea his team was paying for two AI coding tools simultaneously. The overlap detection exists because of this pattern. Second interview surfaced that "primary use case" is actually harder to define than I thought — most teams use AI for both coding AND writing. Added "mixed" as a first-class option and made it the default.

**What I learned:**
The $500/mo threshold for showing Credex prominently is probably too high — one interviewee said they'd want to talk to Credex at $200/mo savings. Kept it at $500 for now but noted this as a tuning opportunity.

**Blockers / what I'm stuck on:**
Third interview scheduled for tomorrow morning.

**Plan for tomorrow:**
Third user interview. Write all documentation files. Set up GitHub Actions CI.

---

## Day 6 — 2026-05-10

**Hours worked:** 8

**What I did:**
Third user interview done. Set up GitHub Actions CI (`.github/workflows/ci.yml`) running lint + tests on every push to main. Wrote PRICING_DATA.md, PROMPTS.md, GTM.md, ECONOMICS.md, LANDING_COPY.md, METRICS.md, REFLECTION.md, TESTS.md. Cross-checked every pricing number against official vendor pages — found that Windsurf's Pro plan had changed from $12 to $15 since my initial research. Updated pricing.ts. Deployed to Vercel and verified Lighthouse scores.

**What I learned:**
CI setup with `vitest` in a Next.js monorepo requires explicit `--passWithNoTests` flag if test files aren't detected — avoided this by ensuring the test file path is explicit in vitest config.

**Blockers / what I'm stuck on:**
Lighthouse Performance is 82 on mobile — slightly under the 85 target. The culprit is the Google Fonts load (Space Mono + Syne). Adding `font-display: swap` and `preconnect` should fix it.

**Plan for tomorrow:**
Fix Lighthouse Performance. Final review of all files. Submit.

---

## Day 7 — 2026-05-11

**Hours worked:** 3

**What I did:**
Fixed Lighthouse Performance: added `preconnect` for fonts, moved font loading to `<head>` with `display=swap`, set explicit image dimensions. Score now 87. Final review of all documentation files for consistency (pricing numbers, tool names). Re-ran tests — all 11 pass. Final commit and deployment. Verified the live URL loads, audit completes, results render, share URL works.

**What I learned:**
The `preconnect` hint for `fonts.gstatic.com` is different from `fonts.googleapis.com` — you need both. Missing one drops Performance by ~5 points.

**Blockers / what I'm stuck on:**
None. Submission ready.

**Plan for tomorrow:**
Submit. Wait.
