# USER_INTERVIEWS.md

Three conversations conducted May 7–9, 2026. Each was 12–18 minutes via Zoom or voice call. Reached out via X DMs and a shared Indie Hackers Slack.

---

## Interview 1 — M.R., CTO, 8-person B2B SaaS (Series A)

**Role / Stage:** CTO at a Series A fintech, team of 8 engineers. Closed a $4M round 6 months ago. Based in Austin.

**AI tool stack at time of interview:**
- Cursor Business (8 seats) — $320/mo
- GitHub Copilot Business (8 seats) — $152/mo
- ChatGPT Team (8 seats) — $240/mo
- Anthropic API direct — ~$180/mo
- **Total: ~$892/mo**

**Direct quotes:**

> "I honestly haven't looked at this in months. We added Cursor when it came out, kept Copilot because some guys prefer it, and I don't know who's even using what at this point."

> "The Anthropic API spend bothers me because I can't tell if it's our product using it or people just experimenting on company accounts."

> "If you told me I'm wasting $300/mo, I'd be annoyed at myself. That's rent money."

**Most surprising thing they said:**
He didn't know that GitHub Copilot and Cursor served nearly identical functions. He thought Copilot was "more for autocomplete" and Cursor was "more for chat." When I explained both do both, he paused and said: *"So we're paying for the same thing twice for every engineer."* He'd never framed it that way.

**What it changed about my design:**
The overlap detection feature was already in the plan, but this conversation confirmed it needs to be the *most prominent* finding when it fires — not buried in a per-tool card. If even a technical CTO didn't see the overlap, the average engineering manager definitely won't. I made the overlap flag visually distinct (amber warning chip, prominent in the card header).

---

## Interview 2 — A.K., Founder/Engineer, 3-person startup (pre-seed)

**Role / Stage:** Solo founder + 2 contractors. Building a developer tooling product. Pre-revenue, 4 months old. Based in London.

**AI tool stack:**
- Cursor Pro (1 seat) — $20/mo
- Claude Pro (1 seat) — $20/mo
- Windsurf Pro (1 seat) — $15/mo
- **Total: ~$55/mo**

**Direct quotes:**

> "I'm on everything because I don't want to miss something. Every tool has its thing."

> "Honestly the thing I'd pay for is knowing which one is *actually* better for my use case. Not in theory — for my specific code."

> "I looked at Credex once but I didn't understand what they were selling. Like, are they reselling seats? Are they a broker? It wasn't clear."

**Most surprising thing they said:**
He's paying for three coding tools simultaneously and uses all of them — but for different tasks (Windsurf for long-context refactors, Cursor for inline completions, Claude for architecture questions). He genuinely uses all three, which means for him the overlap isn't waste, it's intentional. He said: *"I bet most people don't use them this way though."*

**What it changed about my design:**
The "optimal" state for multi-tool power users needs a different message than "you're wasting money." I added a softer copy path for the optimal result: "Your stack shows intentional tool selection — no obvious overlap detected." This validates the user's choices rather than implying they did something wrong. I also added a note to the Credex promo to explain what Credex actually does in one sentence — this interviewee's confusion about the business model confirmed the copy needs to be explicit.

---

## Interview 3 — J.T., Engineering Manager, 22-person startup (Series B)

**Role / Stage:** Engineering manager at a Series B SaaS ($12M raised). Manages 6 engineers on the platform team. Based in New York.

**AI tool stack (her team only):**
- GitHub Copilot Enterprise (6 seats) — $234/mo
- Claude Team (6 seats) — $180/mo
- ChatGPT Plus (4 individual seats, self-expensed) — $80/mo
- **Total she manages: ~$414/mo**

**Direct quotes:**

> "The ChatGPT Plus seats are on personal cards and expensed. I have no visibility into it. Finance just approves it."

> "We got the Copilot Enterprise license because the enterprise sales rep told us it was better. I've never actually evaluated whether anyone uses the fine-tuning features."

> "A tool that just told me 'here's what you don't need and why' would save me an actual meeting with my VP of Engineering."

**Most surprising thing they said:**
She said the *bottleneck to saving money isn't knowing what to cut — it's having a document she can show her VP.* The SpendLens audit report needs to be shareable internally, not just externally. The unique URL and the email report are more valuable than I initially thought — they're decision-making artifacts for getting budget changes approved, not just self-service insights.

**What it changed about my design:**
Added a "Share this audit" section more prominently at the top of the results page (not just at the bottom). Also strengthened the per-tool reasoning to be explicit enough that a non-technical VP could read it and agree with the recommendation — this is why each recommendation has a "confidence" rating and a full sentence of reasoning, not just a dollar number.
