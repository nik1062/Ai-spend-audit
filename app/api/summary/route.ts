import { NextRequest, NextResponse } from "next/server";
import type { AuditResult } from "@/lib/audit-engine";

// Fallback template summary
function generateTemplateSummary(result: AuditResult): string {
  const { totalCurrentMonthly, totalMonthlySavings, toolResults, input } = result;
  const topSaving = toolResults
    .filter((r) => r.recommendation.monthlySavings > 0)
    .sort((a, b) => b.recommendation.monthlySavings - a.recommendation.monthlySavings)[0];

  if (totalMonthlySavings === 0) {
    return `Your AI tool stack of $${totalCurrentMonthly}/mo is well-optimized for a ${input.teamSize}-person ${input.useCase} team. You're on the right plans for your scale, and there's no obvious overspend in your current setup. Keep an eye on seat counts as your team grows — that's typically where costs drift.`;
  }

  return `Your ${input.teamSize}-person team is spending $${totalCurrentMonthly}/mo on AI tools — and we've identified $${totalMonthlySavings}/mo in savings ($${result.totalAnnualSavings}/year) without any capability loss. ${
    topSaving
      ? `The biggest opportunity is ${topSaving.toolName}: ${topSaving.recommendation.title.toLowerCase()}, saving $${topSaving.recommendation.monthlySavings}/mo.`
      : ""
  } These aren't vague "maybe" optimizations — they're specific plan or seat changes that finance would approve today.`;
}

export async function POST(request: NextRequest) {
  try {
    const { auditResult } = (await request.json()) as { auditResult: AuditResult };

    if (!auditResult) {
      return NextResponse.json({ error: "No audit result provided" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      // Graceful fallback
      return NextResponse.json({
        summary: generateTemplateSummary(auditResult),
        source: "template",
      });
    }

    // Build prompt
    const toolSummary = auditResult.toolResults
      .map(
        (r) =>
          `- ${r.toolName} (${r.currentPlanName}, ${r.toolInput.seats} seat${r.toolInput.seats > 1 ? "s" : ""}): $${r.currentMonthlyCost}/mo → ${r.recommendation.title} (saves $${r.recommendation.monthlySavings}/mo)`
      )
      .join("\n");

    const prompt = `You are a CFO advisor reviewing a startup's AI tool spend audit.

Audit data:
- Team size: ${auditResult.input.teamSize} people
- Primary use case: ${auditResult.input.useCase}
- Total current monthly spend: $${auditResult.totalCurrentMonthly}
- Total recommended monthly spend: $${auditResult.totalRecommendedMonthly}
- Monthly savings identified: $${auditResult.totalMonthlySavings}
- Annual savings: $${auditResult.totalAnnualSavings}

Per-tool findings:
${toolSummary}

Write a 80–120 word personalized audit summary paragraph for this specific team. Be direct, specific, and financial — like a CFO who's seen hundreds of tool stacks. Do NOT use bullet points. Do NOT be generic. Reference specific tools and numbers from the data. End with one concrete next action. Tone: confident, terse, helpful.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5",
        max_tokens: 300,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status}`);
    }

    const data = await response.json();
    const summary = data.content?.[0]?.text ?? generateTemplateSummary(auditResult);

    return NextResponse.json({ summary, source: "ai" });
  } catch (error) {
    console.error("Summary generation error:", error);
    // Always fallback gracefully
    const { auditResult } = await request.json().catch(() => ({ auditResult: null }));
    return NextResponse.json({
      summary: auditResult ? generateTemplateSummary(auditResult) : "Unable to generate summary.",
      source: "template",
    });
  }
}
