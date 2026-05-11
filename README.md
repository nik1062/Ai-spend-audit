# SpendLens — AI Tool Spend Audit

SpendLens is a free web app for startup founders and engineering managers who want to know if they're overpaying for AI tools. Input your stack (Cursor, Claude, ChatGPT, GitHub Copilot, Gemini, and more), and the audit engine tells you exactly where you're overspending, what to switch, and how much you'll save — per tool, with a defensible reason.

**Built by:** [Credex](https://credex.rocks) — B2B AI infrastructure credits marketplace  
**Live URL:** https://spendlens.vercel.app

---

## Screenshots / Walkthrough

**Loom Walkthrough:** https://loom.com/share/PLACEHOLDER

---

## Quick Start

### Requirements
- Node.js 18+

### Install & Run

```bash
git clone https://github.com/YOUR_USERNAME/spendlens
cd spendlens
npm install
cp .env.example .env.local
# Add ANTHROPIC_API_KEY (optional for AI summaries)
npm run dev
# → http://localhost:3000
```

### Run Tests

```bash
npm test
```

### Deploy

```bash
vercel deploy
```

---

## Decisions

1. **Hardcoded rules for audit logic, AI only for summary.** Audit math is deterministic — LLMs hallucinate on dollar figures. The audit engine uses explicit per-tool logic with cited pricing. The AI summary is clearly labeled as an interpretation layer.

2. **In-memory audit storage for MVP.** Avoids DB setup friction during evaluation. The code structure is designed to swap in Supabase with a one-file change (`app/api/audit/route.ts`).

3. **Zustand + localStorage for form persistence.** Zero-config, no round-trips, works without auth. Satisfies the "form state must persist across page reloads" requirement simply.

4. **Space Mono + Syne type pairing.** Financial audit tools should feel precise and terminal-like, not generic SaaS. This pairing avoids the Inter/Roboto aesthetic and gives SpendLens a distinctive fingerprint.

5. **CSS scanline overlay for aesthetic, not a design framework.** The dark terminal aesthetic is a `repeating-linear-gradient` — no framework overhead, easy to remove, keeps Lighthouse Performance high.

---

**Live:** https://spendlens.vercel.app
