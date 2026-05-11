import { TOOLS, getPlan, type ToolId, type UseCase } from "./pricing";

export interface ToolInput {
  toolId: ToolId;
  planId: string;
  seats: number;
  monthlySpend: number; // actual spend (may differ from plan * seats for API tools)
}

export interface AuditInput {
  tools: ToolInput[];
  teamSize: number;
  useCase: UseCase;
  email?: string;
  company?: string;
  role?: string;
}

export type RecommendationType =
  | "downgrade_plan"
  | "upgrade_plan"
  | "reduce_seats"
  | "switch_tool"
  | "switch_to_api"
  | "optimal"
  | "manual_review";

export interface Recommendation {
  type: RecommendationType;
  title: string;
  reason: string;
  suggestedPlanId?: string;
  suggestedToolId?: ToolId;
  suggestedSeats?: number;
  estimatedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  confidence: "high" | "medium" | "low";
}

export interface ToolAuditResult {
  toolInput: ToolInput;
  toolName: string;
  currentPlanName: string;
  currentMonthlyCost: number;
  recommendation: Recommendation;
  flags: string[];
}

export interface AuditResult {
  id: string;
  createdAt: string;
  input: AuditInput;
  toolResults: ToolAuditResult[];
  totalCurrentMonthly: number;
  totalRecommendedMonthly: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsCategory: "high" | "medium" | "low" | "optimal";
  aiSummary?: string;
}

// ── Audit logic per tool ───────────────────────────────────────────────────

function auditCursor(input: ToolInput, teamSize: number, useCase: UseCase): ToolAuditResult {
  const tool = TOOLS.cursor;
  const plan = getPlan("cursor", input.planId);
  const currentPlanName = plan?.name ?? input.planId;
  const currentMonthlyCost = input.monthlySpend;
  const flags: string[] = [];
  let recommendation: Recommendation;

  // Business plan for very small teams is overkill vs Pro
  if (input.planId === "business" && input.seats <= 3) {
    const proCost = 20 * input.seats;
    const savings = currentMonthlyCost - proCost;
    flags.push("Business plan overhead for ≤3 seats");
    recommendation = {
      type: "downgrade_plan",
      title: "Downgrade to Cursor Pro",
      reason: `At ${input.seats} seats, Cursor Business ($40/seat) costs $${currentMonthlyCost}/mo. Cursor Pro ($20/seat) includes all core AI features and saves $${savings}/mo. Business extras (SSO, audit logs, admin dashboard) add value only at 10+ seats.`,
      suggestedPlanId: "pro",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: proCost,
      monthlySavings: savings,
      annualSavings: savings * 12,
      confidence: "high",
    };
  } else if (input.planId === "enterprise" && input.seats < 20) {
    const businessCost = 40 * input.seats;
    const savings = currentMonthlyCost - businessCost;
    flags.push("Enterprise plan below minimum recommended seats");
    recommendation = {
      type: "downgrade_plan",
      title: "Downgrade to Cursor Business",
      reason: `Enterprise is designed for 20+ seat deployments with custom SLAs. At ${input.seats} seats, Business tier ($40/seat) covers all your needs and saves $${savings}/mo.`,
      suggestedPlanId: "business",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: businessCost,
      monthlySavings: savings,
      annualSavings: savings * 12,
      confidence: "high",
    };
  } else if (input.planId === "hobby" && useCase === "coding" && input.seats > 0) {
    const proCost = 20 * input.seats;
    flags.push("Hobby plan for professional coding use");
    recommendation = {
      type: "upgrade_plan",
      title: "Upgrade to Cursor Pro",
      reason: `For professional coding, Hobby's 50 slow requests/month will create bottlenecks. Pro's 500 fast requests and unlimited completions pay for themselves in recaptured developer time (1 hour saved = ${Math.round(proCost * 2)} value at typical dev rates).`,
      suggestedPlanId: "pro",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: proCost,
      monthlySavings: -proCost,
      annualSavings: -proCost * 12,
      confidence: "medium",
    };
  } else if (
    (useCase === "writing" || useCase === "research") &&
    input.planId !== "hobby" &&
    input.monthlySpend > 0
  ) {
    // Coding IDEs for non-coders
    flags.push("Coding tool for non-coding use case");
    recommendation = {
      type: "switch_tool",
      title: "Consider Claude Pro instead",
      reason: `Cursor is a coding IDE — for ${useCase} work, you're paying for features you can't use (AI code completions, IDE integration). Claude Pro ($20/seat) is purpose-built for ${useCase} and would save $${currentMonthlyCost - 20 * input.seats}/mo.`,
      suggestedToolId: "claude",
      suggestedPlanId: "pro",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: 20 * input.seats,
      monthlySavings: currentMonthlyCost - 20 * input.seats,
      annualSavings: (currentMonthlyCost - 20 * input.seats) * 12,
      confidence: "medium",
    };
  } else {
    recommendation = {
      type: "optimal",
      title: "Spend looks appropriate",
      reason: `${input.seats} seat${input.seats > 1 ? "s" : ""} on Cursor ${currentPlanName} at $${Math.round(currentMonthlyCost / input.seats)}/seat aligns with your team size and coding use case. No obvious overspend detected.`,
      estimatedMonthlyCost: currentMonthlyCost,
      monthlySavings: 0,
      annualSavings: 0,
      confidence: "high",
    };
  }

  return {
    toolInput: input,
    toolName: tool.name,
    currentPlanName,
    currentMonthlyCost,
    recommendation,
    flags,
  };
}

function auditGithubCopilot(input: ToolInput, teamSize: number, useCase: UseCase): ToolAuditResult {
  const tool = TOOLS.github_copilot;
  const plan = getPlan("github_copilot", input.planId);
  const currentPlanName = plan?.name ?? input.planId;
  const currentMonthlyCost = input.monthlySpend;
  const flags: string[] = [];
  let recommendation: Recommendation;

  // Check overlap with Cursor
  if (useCase === "coding") {
    if (input.planId === "enterprise" && input.seats < 10) {
      const bizCost = 19 * input.seats;
      const savings = currentMonthlyCost - bizCost;
      flags.push("Enterprise plan for small team");
      recommendation = {
        type: "downgrade_plan",
        title: "Downgrade to GitHub Copilot Business",
        reason: `Copilot Enterprise ($39/seat) adds Copilot Workspace and fine-tuning — features that require dedicated adoption effort. At ${input.seats} seats, Business ($19/seat) covers all practical needs and saves $${savings}/mo.`,
        suggestedPlanId: "business",
        suggestedSeats: input.seats,
        estimatedMonthlyCost: bizCost,
        monthlySavings: savings,
        annualSavings: savings * 12,
        confidence: "high",
      };
    } else if (input.planId === "business" && input.seats <= 2) {
      const indivCost = 10 * input.seats;
      const savings = currentMonthlyCost - indivCost;
      flags.push("Business plan for solo/duo");
      recommendation = {
        type: "downgrade_plan",
        title: "Switch to GitHub Copilot Individual",
        reason: `Copilot Business ($19/seat) adds policy management and audit logs that serve no practical purpose at 1–2 devs. Individual ($10/seat) has identical AI capabilities and saves $${savings}/mo.`,
        suggestedPlanId: "individual",
        suggestedSeats: input.seats,
        estimatedMonthlyCost: indivCost,
        monthlySavings: savings,
        annualSavings: savings * 12,
        confidence: "high",
      };
    } else {
      recommendation = {
        type: "optimal",
        title: "Spend looks appropriate",
        reason: `GitHub Copilot ${currentPlanName} at ${input.seats} seat${input.seats > 1 ? "s" : ""} is well-priced for coding teams. If you're also paying for Cursor, consider whether both tools are actively used — overlap between AI coding assistants is common and expensive.`,
        estimatedMonthlyCost: currentMonthlyCost,
        monthlySavings: 0,
        annualSavings: 0,
        confidence: "medium",
      };
    }
  } else {
    const savings = currentMonthlyCost;
    flags.push("Coding tool for non-coding use case");
    recommendation = {
      type: "switch_tool",
      title: "Drop GitHub Copilot — wrong tool",
      reason: `GitHub Copilot is a code completion tool inside VS Code / JetBrains. For ${useCase} work, you're paying $${currentMonthlyCost}/mo for a tool your team cannot meaningfully use. Redirect that spend to Claude or ChatGPT.`,
      suggestedToolId: "claude",
      suggestedPlanId: "pro",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: 0,
      monthlySavings: savings,
      annualSavings: savings * 12,
      confidence: "high",
    };
  }

  return {
    toolInput: input,
    toolName: tool.name,
    currentPlanName,
    currentMonthlyCost,
    recommendation,
    flags,
  };
}

function auditClaude(input: ToolInput, teamSize: number, useCase: UseCase): ToolAuditResult {
  const tool = TOOLS.claude;
  const plan = getPlan("claude", input.planId);
  const currentPlanName = plan?.name ?? input.planId;
  const currentMonthlyCost = input.monthlySpend;
  const flags: string[] = [];
  let recommendation: Recommendation;

  if (input.planId === "team" && input.seats <= 2) {
    const proCost = 20 * input.seats;
    const savings = currentMonthlyCost - proCost;
    flags.push("Team plan for ≤2 users");
    recommendation = {
      type: "downgrade_plan",
      title: "Switch to Claude Pro",
      reason: `Claude Team ($30/seat, min 1 seat) costs $${currentMonthlyCost}/mo for ${input.seats} user${input.seats > 1 ? "s" : ""}. At this size, Pro ($20/seat) provides identical AI capabilities — shared Projects still work. Team is worth it only when admin controls and data isolation become a priority (typically 5+ seats).`,
      suggestedPlanId: "pro",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: proCost,
      monthlySavings: savings,
      annualSavings: savings * 12,
      confidence: "high",
    };
  } else if (input.planId === "max" && useCase === "writing") {
    const proCost = 20 * input.seats;
    const savings = currentMonthlyCost - proCost;
    flags.push("Max plan potentially over-provisioned for writing use case");
    recommendation = {
      type: "downgrade_plan",
      title: "Consider downgrading to Claude Pro",
      reason: `Claude Max ($100/seat) is designed for heavy users who hit Pro's limits daily — primarily researchers and power users running extended thinking tasks. For ${useCase} work, Pro ($20/seat) is sufficient for 95% of teams and saves $${savings}/mo.`,
      suggestedPlanId: "pro",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: proCost,
      monthlySavings: savings,
      annualSavings: savings * 12,
      confidence: "medium",
    };
  } else if (input.planId === "enterprise" && input.seats < 10) {
    const teamCost = 30 * input.seats;
    const savings = currentMonthlyCost - teamCost;
    flags.push("Enterprise below recommended threshold");
    recommendation = {
      type: "downgrade_plan",
      title: "Downgrade to Claude Team",
      reason: `Claude Enterprise is designed for 10+ seat deployments needing SSO, custom data residency, and dedicated support. At ${input.seats} seats, Team ($30/seat) meets all practical collaboration needs and saves $${savings}/mo.`,
      suggestedPlanId: "team",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: teamCost,
      monthlySavings: savings,
      annualSavings: savings * 12,
      confidence: "high",
    };
  } else {
    recommendation = {
      type: "optimal",
      title: "Spend looks well-calibrated",
      reason: `Claude ${currentPlanName} at ${input.seats} seat${input.seats > 1 ? "s" : ""} is appropriate for your team profile. Anthropic's pricing is competitive — no material savings available without changing your workflow.`,
      estimatedMonthlyCost: currentMonthlyCost,
      monthlySavings: 0,
      annualSavings: 0,
      confidence: "high",
    };
  }

  return {
    toolInput: input,
    toolName: tool.name,
    currentPlanName,
    currentMonthlyCost,
    recommendation,
    flags,
  };
}

function auditChatGPT(input: ToolInput, teamSize: number, useCase: UseCase): ToolAuditResult {
  const tool = TOOLS.chatgpt;
  const plan = getPlan("chatgpt", input.planId);
  const currentPlanName = plan?.name ?? input.planId;
  const currentMonthlyCost = input.monthlySpend;
  const flags: string[] = [];
  let recommendation: Recommendation;

  if (input.planId === "team" && input.seats < 3) {
    const plusCost = 20 * input.seats;
    const savings = currentMonthlyCost - plusCost;
    flags.push("Team plan for <3 users");
    recommendation = {
      type: "downgrade_plan",
      title: "Downgrade to ChatGPT Plus",
      reason: `ChatGPT Team ($30/seat) requires a 2-person minimum and adds workspace and admin features. At ${input.seats} seat${input.seats > 1 ? "s" : ""}, Plus ($20/seat) provides identical model access (GPT-4o, DALL-E, Advanced Analysis). Save $${savings}/mo with no capability loss.`,
      suggestedPlanId: "plus",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: plusCost,
      monthlySavings: savings,
      annualSavings: savings * 12,
      confidence: "high",
    };
  } else if (input.planId === "enterprise" && input.seats < 10) {
    const teamCost = 30 * input.seats;
    const savings = currentMonthlyCost - teamCost;
    flags.push("Enterprise below recommended threshold");
    recommendation = {
      type: "downgrade_plan",
      title: "Downgrade to ChatGPT Team",
      reason: `Enterprise is priced for 10+ seats needing custom limits, SSO, and dedicated support. At ${input.seats} seats, Team ($30/seat) covers all practical needs and saves $${savings}/mo.`,
      suggestedPlanId: "team",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: teamCost,
      monthlySavings: savings,
      annualSavings: savings * 12,
      confidence: "high",
    };
  } else if (
    (useCase === "coding") &&
    input.seats > 3 &&
    input.planId === "team"
  ) {
    // Coding teams might be better on Cursor
    flags.push("General AI tool for coding-heavy team");
    recommendation = {
      type: "switch_tool",
      title: "Consider Cursor for coding-first teams",
      reason: `For teams where coding is the primary use case, Cursor Pro ($20/seat) with deep IDE integration typically outperforms ChatGPT's code generation by 30–50% on developer workflows. At ${input.seats} seats, switching saves $${currentMonthlyCost - 20 * input.seats}/mo and likely improves output quality.`,
      suggestedToolId: "cursor",
      suggestedPlanId: "pro",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: 20 * input.seats,
      monthlySavings: currentMonthlyCost - 20 * input.seats,
      annualSavings: (currentMonthlyCost - 20 * input.seats) * 12,
      confidence: "medium",
    };
  } else {
    recommendation = {
      type: "optimal",
      title: "Spend looks appropriate",
      reason: `ChatGPT ${currentPlanName} at ${input.seats} seat${input.seats > 1 ? "s" : ""} is well-matched to your team. OpenAI's pricing is market-rate. No material savings available without changing tooling.`,
      estimatedMonthlyCost: currentMonthlyCost,
      monthlySavings: 0,
      annualSavings: 0,
      confidence: "high",
    };
  }

  return {
    toolInput: input,
    toolName: tool.name,
    currentPlanName,
    currentMonthlyCost,
    recommendation,
    flags,
  };
}

function auditAPI(
  input: ToolInput,
  teamSize: number,
  useCase: UseCase,
  toolId: "anthropic_api" | "openai_api"
): ToolAuditResult {
  const tool = TOOLS[toolId];
  const currentMonthlyCost = input.monthlySpend;
  const flags: string[] = [];
  let recommendation: Recommendation;

  // High API spend with small teams suggests either inefficient prompting or could consolidate to seats
  if (currentMonthlyCost > teamSize * 30 && teamSize <= 10) {
    const seatAlternativeCost =
      toolId === "anthropic_api" ? 30 * teamSize : 30 * teamSize; // Team plans
    const savings = currentMonthlyCost - seatAlternativeCost;

    if (savings > 50) {
      flags.push("API spend high relative to team size — seat plan may be more economical");
      recommendation = {
        type: "switch_tool",
        title: `Consider seat-based plan instead of ${tool.name}`,
        reason: `At $${currentMonthlyCost}/mo API spend for ${teamSize} people, a Team subscription (${
          toolId === "anthropic_api" ? "Claude Team at $30/seat" : "ChatGPT Team at $30/seat"
        }) would cost $${seatAlternativeCost}/mo — saving $${savings}/mo with unlimited interactive usage included.`,
        suggestedToolId: toolId === "anthropic_api" ? "claude" : "chatgpt",
        suggestedPlanId: "team",
        suggestedSeats: teamSize,
        estimatedMonthlyCost: seatAlternativeCost,
        monthlySavings: savings,
        annualSavings: savings * 12,
        confidence: "medium",
      };
    } else {
      recommendation = {
        type: "optimal",
        title: "API spend is appropriate",
        reason: `$${currentMonthlyCost}/mo on ${tool.name} for a ${teamSize}-person team is within normal range. Ensure you're using prompt caching and batch API for eligible workloads — these can reduce token costs by 50–90%.`,
        estimatedMonthlyCost: currentMonthlyCost,
        monthlySavings: 0,
        annualSavings: 0,
        confidence: "medium",
      };
    }
  } else {
    recommendation = {
      type: "optimal",
      title: "API spend is appropriate",
      reason: `$${currentMonthlyCost}/mo on ${tool.name} is proportional to your usage signals. Consider enabling prompt caching (50% discount on cached tokens) and reviewing model selection — Claude Haiku/GPT-4o mini handle many tasks at 10–20x lower cost than flagship models.`,
      estimatedMonthlyCost: currentMonthlyCost,
      monthlySavings: 0,
      annualSavings: 0,
      confidence: "medium",
    };
  }

  return {
    toolInput: input,
    toolName: tool.name,
    currentPlanName: "Pay as you go",
    currentMonthlyCost,
    recommendation,
    flags,
  };
}

function auditGemini(input: ToolInput, teamSize: number, useCase: UseCase): ToolAuditResult {
  const tool = TOOLS.gemini;
  const plan = getPlan("gemini", input.planId);
  const currentPlanName = plan?.name ?? input.planId;
  const currentMonthlyCost = input.monthlySpend;
  const flags: string[] = [];
  let recommendation: Recommendation;

  // Google One AI Premium overlaps with Workspace if they have it
  if (input.planId === "advanced" && input.seats > 1) {
    const workspaceCost = 30 * input.seats;
    const savings = currentMonthlyCost - workspaceCost;
    flags.push("Multiple Google One seats — Workspace Gemini may be more efficient");

    if (savings > 0) {
      recommendation = {
        type: "switch_tool",
        title: "Switch to Gemini for Workspace",
        reason: `${input.seats} Google One AI Premium seats ($20/seat) totals $${currentMonthlyCost}/mo but gives each user a separate subscription. Gemini for Workspace Business ($30/seat) integrates with Gmail, Docs, Sheets, and Meet — more useful for teams and avoids 2TB storage redundancy.`,
        suggestedPlanId: "business",
        suggestedSeats: input.seats,
        estimatedMonthlyCost: workspaceCost,
        monthlySavings: savings,
        annualSavings: savings * 12,
        confidence: "medium",
      };
    } else {
      recommendation = {
        type: "optimal",
        title: "Spend looks appropriate",
        reason: `Gemini ${currentPlanName} at ${input.seats} seats is priced competitively. If your team uses Google Workspace, consolidating to Gemini for Workspace adds integration value at similar cost.`,
        estimatedMonthlyCost: currentMonthlyCost,
        monthlySavings: 0,
        annualSavings: 0,
        confidence: "medium",
      };
    }
  } else {
    recommendation = {
      type: "optimal",
      title: "Spend looks appropriate",
      reason: `Gemini ${currentPlanName} is competitive for ${useCase} work, especially for teams already in the Google ecosystem. No material savings opportunity identified.`,
      estimatedMonthlyCost: currentMonthlyCost,
      monthlySavings: 0,
      annualSavings: 0,
      confidence: "medium",
    };
  }

  return {
    toolInput: input,
    toolName: tool.name,
    currentPlanName,
    currentMonthlyCost,
    recommendation,
    flags,
  };
}

function auditWindsurf(input: ToolInput, teamSize: number, useCase: UseCase): ToolAuditResult {
  const tool = TOOLS.windsurf;
  const plan = getPlan("windsurf", input.planId);
  const currentPlanName = plan?.name ?? input.planId;
  const currentMonthlyCost = input.monthlySpend;
  const flags: string[] = [];
  let recommendation: Recommendation;

  if (input.planId === "teams" && input.seats <= 2) {
    const proCost = 15 * input.seats;
    const savings = currentMonthlyCost - proCost;
    flags.push("Teams plan for ≤2 seats");
    recommendation = {
      type: "downgrade_plan",
      title: "Downgrade to Windsurf Pro",
      reason: `Windsurf Teams ($35/seat) adds management features that don't apply at 1–2 devs. Pro ($15/seat) has identical AI capabilities and saves $${savings}/mo.`,
      suggestedPlanId: "pro",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: proCost,
      monthlySavings: savings,
      annualSavings: savings * 12,
      confidence: "high",
    };
  } else if (useCase !== "coding") {
    const savings = currentMonthlyCost;
    flags.push("Coding tool for non-coding use case");
    recommendation = {
      type: "switch_tool",
      title: "Windsurf is a coding tool — wrong fit",
      reason: `Windsurf is an AI coding editor. For ${useCase} work, you're paying $${currentMonthlyCost}/mo for an IDE you likely don't open. Redirect to Claude or ChatGPT for your actual use case.`,
      suggestedToolId: "claude",
      suggestedPlanId: "pro",
      suggestedSeats: input.seats,
      estimatedMonthlyCost: 0,
      monthlySavings: savings,
      annualSavings: savings * 12,
      confidence: "high",
    };
  } else {
    recommendation = {
      type: "optimal",
      title: "Spend looks appropriate",
      reason: `Windsurf ${currentPlanName} at ${input.seats} seat${input.seats > 1 ? "s" : ""} is well-priced for coding teams. At $15/seat for Pro, it's one of the most affordable AI coding tools on the market.`,
      estimatedMonthlyCost: currentMonthlyCost,
      monthlySavings: 0,
      annualSavings: 0,
      confidence: "high",
    };
  }

  return {
    toolInput: input,
    toolName: tool.name,
    currentPlanName,
    currentMonthlyCost,
    recommendation,
    flags,
  };
}

// ── Overlap detection ──────────────────────────────────────────────────────

function detectOverlaps(results: ToolAuditResult[], useCase: UseCase): ToolAuditResult[] {
  const codingTools = results.filter(
    (r) =>
      ["cursor", "windsurf", "github_copilot"].includes(r.toolInput.toolId) &&
      r.recommendation.type !== "switch_tool"
  );

  // If paying for 2+ coding IDEs, flag the cheaper one as redundant
  if (codingTools.length >= 2) {
    const sorted = [...codingTools].sort(
      (a, b) => a.currentMonthlyCost - b.currentMonthlyCost
    );
    const cheaper = sorted[0];
    const idx = results.findIndex((r) => r.toolInput.toolId === cheaper.toolInput.toolId);
    if (idx !== -1 && results[idx].recommendation.type === "optimal") {
      const savings = cheaper.currentMonthlyCost;
      results[idx] = {
        ...results[idx],
        flags: [...results[idx].flags, "Overlapping coding tool"],
        recommendation: {
          type: "switch_tool",
          title: `Remove ${cheaper.toolName} — tool overlap`,
          reason: `You're paying for ${codingTools.length} AI coding tools simultaneously. ${cheaper.toolName} ($${cheaper.currentMonthlyCost}/mo) is the lower-value spend given your stack. Teams report that AI coding assistants compound poorly — devs anchor to one tool anyway. Consolidate and save $${savings}/mo.`,
          estimatedMonthlyCost: 0,
          monthlySavings: savings,
          annualSavings: savings * 12,
          confidence: "medium",
        },
      };
    }
  }

  // If paying for both ChatGPT and Claude at similar tier, suggest consolidation
  const generalTools = results.filter((r) =>
    ["claude", "chatgpt"].includes(r.toolInput.toolId)
  );
  if (generalTools.length === 2) {
    const [first, second] = generalTools;
    const cheaper = first.currentMonthlyCost <= second.currentMonthlyCost ? first : second;
    const idx = results.findIndex((r) => r.toolInput.toolId === cheaper.toolInput.toolId);
    if (idx !== -1 && results[idx].recommendation.type === "optimal") {
      const savings = cheaper.currentMonthlyCost;
      results[idx] = {
        ...results[idx],
        flags: [...results[idx].flags, "Duplicate general AI assistant"],
        recommendation: {
          type: "switch_tool",
          title: `Consolidate — ${cheaper.toolName} is redundant`,
          reason: `Paying for both Claude and ChatGPT at the same tier means your team has two near-equivalent general AI assistants. Most teams standardize on one. Dropping ${cheaper.toolName} ($${cheaper.currentMonthlyCost}/mo) and committing to the other saves $${savings}/mo with negligible capability loss.`,
          estimatedMonthlyCost: 0,
          monthlySavings: savings,
          annualSavings: savings * 12,
          confidence: "medium",
        },
      };
    }
  }

  return results;
}

// ── Main audit function ────────────────────────────────────────────────────

export function encodeAuditInput(input: AuditInput): string {
  try {
    const json = JSON.stringify(input);
    // Use btoa with encodeURIComponent for safe base64 encoding of Unicode
    return btoa(encodeURIComponent(json));
  } catch (e) {
    console.error("Failed to encode audit input", e);
    return "";
  }
}

export function decodeAuditInput(encoded: string): AuditInput | null {
  try {
    const json = decodeURIComponent(atob(encoded));
    return JSON.parse(json) as AuditInput;
  } catch (e) {
    console.error("Failed to decode audit input", e);
    return null;
  }
}

export function runAudit(input: AuditInput, auditId: string): AuditResult {
  const toolResults: ToolAuditResult[] = [];

  for (const toolInput of input.tools) {
    if (toolInput.monthlySpend === 0 && toolInput.planId !== "api" && toolInput.planId !== "payg") {
      // Free plan — skip unless it's an API tool with 0 spend
    }

    let result: ToolAuditResult;

    switch (toolInput.toolId) {
      case "cursor":
        result = auditCursor(toolInput, input.teamSize, input.useCase);
        break;
      case "github_copilot":
        result = auditGithubCopilot(toolInput, input.teamSize, input.useCase);
        break;
      case "claude":
        result = auditClaude(toolInput, input.teamSize, input.useCase);
        break;
      case "chatgpt":
        result = auditChatGPT(toolInput, input.teamSize, input.useCase);
        break;
      case "anthropic_api":
        result = auditAPI(toolInput, input.teamSize, input.useCase, "anthropic_api");
        break;
      case "openai_api":
        result = auditAPI(toolInput, input.teamSize, input.useCase, "openai_api");
        break;
      case "gemini":
        result = auditGemini(toolInput, input.teamSize, input.useCase);
        break;
      case "windsurf":
        result = auditWindsurf(toolInput, input.teamSize, input.useCase);
        break;
      default:
        result = {
          toolInput,
          toolName: toolInput.toolId,
          currentPlanName: toolInput.planId,
          currentMonthlyCost: toolInput.monthlySpend,
          recommendation: {
            type: "manual_review",
            title: "Manual review needed",
            reason: "This tool is not yet in our audit database. Check vendor pricing page for optimization opportunities.",
            estimatedMonthlyCost: toolInput.monthlySpend,
            monthlySavings: 0,
            annualSavings: 0,
            confidence: "low",
          },
          flags: [],
        };
    }

    toolResults.push(result);
  }

  // Run overlap detection
  const finalResults = detectOverlaps(toolResults, input.useCase);

  const totalCurrentMonthly = finalResults.reduce((sum, r) => sum + r.currentMonthlyCost, 0);
  const totalRecommendedMonthly = finalResults.reduce(
    (sum, r) => sum + r.recommendation.estimatedMonthlyCost,
    0
  );
  const totalMonthlySavings = Math.max(0, totalCurrentMonthly - totalRecommendedMonthly);
  const totalAnnualSavings = totalMonthlySavings * 12;

  let savingsCategory: AuditResult["savingsCategory"];
  if (totalMonthlySavings >= 500) savingsCategory = "high";
  else if (totalMonthlySavings >= 100) savingsCategory = "medium";
  else if (totalMonthlySavings > 0) savingsCategory = "low";
  else savingsCategory = "optimal";

  return {
    id: auditId,
    createdAt: new Date().toISOString(),
    input,
    toolResults: finalResults,
    totalCurrentMonthly,
    totalRecommendedMonthly,
    totalMonthlySavings,
    totalAnnualSavings,
    savingsCategory,
  };
}
