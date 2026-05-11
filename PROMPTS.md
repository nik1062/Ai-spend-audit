# PROMPTS.md

## AI Summary Prompt

Used in `app/api/summary/route.ts` to generate the ~100-word personalized audit summary paragraph.

### Model
`claude-haiku-4-5` (fast, cheap, sufficient for a summary task — no need for Sonnet or Opus here)

### Full Prompt

```
You are a CFO advisor reviewing a startup's AI tool spend audit.

Audit data:
- Team size: {teamSize} people
- Primary use case: {useCase}
- Total current monthly spend: ${totalCurrentMonthly}
- Total recommended monthly spend: ${totalRecommendedMonthly}
- Monthly savings identified: ${totalMonthlySavings}
- Annual savings: ${totalAnnualSavings}

Per-tool findings:
{toolSummary}
(format: "- ToolName (Plan, N seats): $X/mo → Recommendation title (saves $Y/mo)")

Write a 80–120 word personalized audit summary paragraph for this specific team. Be direct, specific, and financial — like a CFO who's seen hundreds of tool stacks. Do NOT use bullet points. Do NOT be generic. Reference specific tools and numbers from the data. End with one concrete next action. Tone: confident, terse, helpful.
```

### Why I wrote it this way

The first 3 drafts of this prompt produced generic output like "Your AI tool spend has room for optimization. Consider reviewing your plans and team size..." — useless.

The key fixes were:
1. **Explicit persona**: "like a CFO who's seen hundreds of tool stacks" — this shifts the register from marketing copy to financial advice
2. **"Do NOT be generic"** — explicit negative instruction. Without it, the model defaults to safe, vague language
3. **"Reference specific tools and numbers"** — forces grounding in the actual data
4. **"End with one concrete next action"** — prevents the model from hedging at the end

### What I tried that didn't work

**Draft 1 — Too open-ended:**
```
Summarize this AI spend audit in 100 words.
Audit: {auditData}
```
Result: Generic boilerplate about "reviewing your AI investments."

**Draft 2 — Too structured:**
```
Write a CFO-style audit summary. Include: overall assessment, top savings opportunity, recommended first action. Keep it under 150 words.
```
Result: Still felt templated — the model was filling in a structure rather than synthesizing the data.

**Draft 3 — Added tone instruction but not specificity:**
```
You are a blunt CFO. Write a 100-word summary of this AI spend audit. Be direct.
Savings: ${savings}/mo
Tools: {toolSummary}
```
Result: Better tone, but still wouldn't reference specific tool names unprompted.

**Final version** — adding "Reference specific tools and numbers from the data" and "Do NOT be generic" as explicit constraints fixed both problems.

### Fallback Behavior

If the API call fails (missing key, 429 rate limit, 500 error, network timeout), the `generateTemplateSummary()` function produces a deterministic paragraph using the same audit data. This ensures the results page always has a summary — it's just not AI-generated. The fallback is clearly functional and not embarrassing; it covers the two main cases (optimal vs. savings-found) with specific numbers.

### Temperature

Not set — uses Anthropic default (1.0). For a financial summary, a slightly lower temperature (0.7) might be worth testing in production to reduce occasional over-creative phrasing.
