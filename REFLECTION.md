# REFLECTION.md

## 1. The hardest bug you hit this week, and how you debugged it

The hardest bug was in the overlap detection logic inside `detectOverlaps()` in `lib/audit-engine.ts`. The function was supposed to find redundant tools when a team pays for multiple coding IDEs simultaneously — and flag the cheaper one as removable. In early testing, it was flagging the *wrong* tool (sometimes the more expensive one), and in some cases producing negative savings numbers.

My first hypothesis was an off-by-one error in the sort. I added `console.log` statements to log the sorted array before the mutation and confirmed the sort was correct. So the bug wasn't in sorting.

Second hypothesis: I was mutating the `results` array while iterating over it. I switched from `.forEach` to a standard `for` loop with an index and re-tested. Still wrong output.

Third hypothesis — this was the real one: the array I was passing to `detectOverlaps` was the *same reference* as `toolResults`, so when the function mutated `results[idx]`, it was spreading correctly but the index lookup (`results.findIndex`) was returning `-1` in some cases because the `toolId` check was comparing against a renamed field. I had refactored `toolInput.toolId` to just `toolId` at one point mid-session, and the `findIndex` predicate was still looking at the old field name.

Fix: standardized on `r.toolInput.toolId` throughout, re-ran all 11 tests, confirmed green. The lesson: when a mutation function takes an array by reference and also reads from that same array, any field rename in the data shape will silently break lookups.

---

## 2. A decision you reversed mid-week, and what made you reverse it

I initially planned to use the Anthropic API for the audit logic itself — pass all the tool inputs to Claude and ask it to generate savings recommendations. This felt elegant: one API call, no hardcoded rules, easy to update.

I reversed this on Day 2 after sketching the prompt. The problem: AI-generated dollar figures in an audit tool are a trust problem, not a capability problem. If a user is told "switching from Cursor Business to Cursor Pro saves you $40/mo" by an LLM, and the LLM is wrong (either because pricing changed or because it hallucinated), the user acts on bad data. The audit engine needs to be testable, reproducible, and traceable to a source URL.

The spec actually hints at this: "For the audit math itself, hardcoded rules are correct — knowing when not to use AI is part of the test." I'd underweighted that line on first read.

After the reversal, I used AI only for the 80–120 word summary, clearly labeled as an AI-generated interpretation. This is the right separation: rules for truth, AI for communication.

---

## 3. What you would build in week 2 if you had it

**Priority 1: Real database + user accounts.** The in-memory store means audits disappear on server restart. Supabase (free tier) with two tables (`audits`, `leads`) would take 2 hours to wire in. With persistence, I can add an audit history page ("your last 3 audits") which increases return visits.

**Priority 2: Dynamic OG images.** Right now the share URL has a static OG image. `@vercel/og` would let me generate per-audit images showing the savings number ("$480/mo overspend found") dynamically. This is the most viral surface — the image is what people see when someone shares the link on Slack or X.

**Priority 3: Benchmark mode.** "Your AI spend per developer is $X — companies your size average $Y." This requires collecting anonymized aggregate data from completed audits. The data model already supports it; I just need a `GET /api/benchmarks?teamSize=5&useCase=coding` endpoint that queries the aggregate.

**Priority 4: Embeddable widget.** A `<script>` tag that anyone can drop on their blog. Renders a mini audit form in an iframe. Distribution multiplier — every blog post about AI costs becomes a lead-gen surface for Credex.

**Priority 5: Upstash rate limiting.** Already installed (`@upstash/ratelimit`, `@upstash/redis`). Would take 30 minutes to wire in — 10 audit requests per IP per hour to prevent abuse.

---

## 4. How you used AI tools

**Tools used:** Claude (claude.ai web + API), GitHub Copilot in VS Code.

**What I used them for:**
- Claude: generating first drafts of documentation files (GTM.md, ECONOMICS.md, LANDING_COPY.md), then editing heavily for specificity. Also used to sanity-check my reasoning in the audit engine ("does this logic hold if a team is on ChatGPT Team at 2 seats?").
- Copilot: autocomplete for TypeScript boilerplate — type definitions, interface shapes, repetitive switch cases.

**What I didn't trust them with:**
- The audit engine reasoning. Every per-tool recommendation was written by hand and cross-checked against the actual pricing pages. AI-generated reasoning for dollar amounts would be wrong in subtle ways I couldn't catch without running the tests.
- The pricing data. I verified every number manually from official pricing pages. LLMs have training cutoffs and routinely hallucinate specific pricing figures.

**One time the AI was wrong and I caught it:**
I asked Claude to draft the ECONOMICS.md section on CAC. It wrote: "LinkedIn ads targeting SaaS CTOs typically cost $8–12 per click." This is off by roughly 10x — LinkedIn B2B clicks run $15–80 depending on targeting. I caught it because I've run LinkedIn campaigns before. The number wasn't flagged as uncertain — it was stated confidently. I replaced it with a range I could actually defend ($30–60/click) and noted it as an estimate.

---

## 5. Self-rating

| Dimension | Rating | Reason |
|-----------|--------|--------|
| Discipline | 7/10 | Worked every day for 7 days, but Day 4 was shorter than I wanted due to interview scheduling overhead. |
| Code quality | 8/10 | TypeScript throughout, clear abstractions, no any types, 11 tests all passing. Deducting for in-memory storage (not production-grade) and no error boundaries on the results page. |
| Design sense | 7/10 | The terminal aesthetic is deliberate and distinctive. The results page is visually readable. Deducting because the audit form is functional but slightly dense — a real design pass would improve the mobile experience. |
| Problem-solving | 8/10 | The overlap detection bug was non-trivial to debug. The "hardcoded rules not AI" decision was the right call. Deducting for not building rate limiting into the MVP (it's installed but not wired). |
| Entrepreneurial thinking | 8/10 | Did real user interviews, found a genuine insight (teams don't know they're paying for overlapping tools), grounded the GTM in specific channels. Deducting because I'd want to talk to 10 people, not 3, before feeling confident in the positioning. |
