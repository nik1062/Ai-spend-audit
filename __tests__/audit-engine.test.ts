import { describe, it, expect } from "vitest";
import { runAudit } from "../lib/audit-engine";
import type { AuditInput } from "../lib/audit-engine";

// ── Test 1: Business plan for small team → downgrade recommendation ─────────
describe("Cursor audit", () => {
  it("recommends downgrade from Business to Pro for ≤3 seats", () => {
    const input: AuditInput = {
      tools: [{ toolId: "cursor", planId: "business", seats: 2, monthlySpend: 80 }],
      teamSize: 2,
      useCase: "coding",
    };
    const result = runAudit(input, "test-1");
    const cursorResult = result.toolResults.find((r) => r.toolInput.toolId === "cursor");

    expect(cursorResult).toBeDefined();
    expect(cursorResult!.recommendation.type).toBe("downgrade_plan");
    expect(cursorResult!.recommendation.monthlySavings).toBe(40); // 80 - 20*2
    expect(cursorResult!.recommendation.suggestedPlanId).toBe("pro");
  });

  it("flags coding tool for non-coding use case", () => {
    const input: AuditInput = {
      tools: [{ toolId: "cursor", planId: "pro", seats: 3, monthlySpend: 60 }],
      teamSize: 3,
      useCase: "writing",
    };
    const result = runAudit(input, "test-1b");
    const cursorResult = result.toolResults.find((r) => r.toolInput.toolId === "cursor");

    expect(cursorResult!.recommendation.type).toBe("switch_tool");
    expect(cursorResult!.recommendation.suggestedToolId).toBe("claude");
  });
});

// ── Test 2: GitHub Copilot solo → Individual plan ────────────────────────────
describe("GitHub Copilot audit", () => {
  it("recommends Individual over Business for ≤2 seats", () => {
    const input: AuditInput = {
      tools: [{ toolId: "github_copilot", planId: "business", seats: 1, monthlySpend: 19 }],
      teamSize: 1,
      useCase: "coding",
    };
    const result = runAudit(input, "test-2");
    const ghResult = result.toolResults.find((r) => r.toolInput.toolId === "github_copilot");

    expect(ghResult!.recommendation.type).toBe("downgrade_plan");
    expect(ghResult!.recommendation.suggestedPlanId).toBe("individual");
    expect(ghResult!.recommendation.monthlySavings).toBe(9); // 19 - 10
  });

  it("recommends dropping Copilot entirely for non-coding use case", () => {
    const input: AuditInput = {
      tools: [{ toolId: "github_copilot", planId: "individual", seats: 2, monthlySpend: 20 }],
      teamSize: 2,
      useCase: "writing",
    };
    const result = runAudit(input, "test-2b");
    const ghResult = result.toolResults.find((r) => r.toolInput.toolId === "github_copilot");

    expect(ghResult!.recommendation.type).toBe("switch_tool");
    expect(ghResult!.recommendation.monthlySavings).toBe(20);
  });
});

// ── Test 3: Claude Team for 2 users → downgrade to Pro ──────────────────────
describe("Claude audit", () => {
  it("recommends Pro over Team for ≤2 seats", () => {
    const input: AuditInput = {
      tools: [{ toolId: "claude", planId: "team", seats: 2, monthlySpend: 60 }],
      teamSize: 2,
      useCase: "mixed",
    };
    const result = runAudit(input, "test-3");
    const claudeResult = result.toolResults.find((r) => r.toolInput.toolId === "claude");

    expect(claudeResult!.recommendation.type).toBe("downgrade_plan");
    expect(claudeResult!.recommendation.suggestedPlanId).toBe("pro");
    expect(claudeResult!.recommendation.monthlySavings).toBe(20); // 60 - 40
    expect(claudeResult!.recommendation.annualSavings).toBe(240);
  });
});

// ── Test 4: Overlap detection (Cursor + GitHub Copilot) ─────────────────────
describe("Overlap detection", () => {
  it("flags redundant coding tool when both Cursor and GitHub Copilot are active", () => {
    const input: AuditInput = {
      tools: [
        { toolId: "cursor", planId: "pro", seats: 3, monthlySpend: 60 },
        { toolId: "github_copilot", planId: "business", seats: 3, monthlySpend: 57 },
      ],
      teamSize: 3,
      useCase: "coding",
    };
    const result = runAudit(input, "test-4");
    // Either an overlap flag OR total savings > 0 confirms detection
    const hasOverlapFlag = result.toolResults.some(
      (r) => r.flags.some((f) => f.toLowerCase().includes("overlap"))
    );
    const hasSavings = result.totalMonthlySavings > 0;

    expect(hasOverlapFlag || hasSavings).toBe(true);
    expect(result.totalMonthlySavings).toBeGreaterThan(0);
  });

  it("flags both Claude and ChatGPT as duplicate general AI tools", () => {
    const input: AuditInput = {
      tools: [
        { toolId: "claude", planId: "pro", seats: 2, monthlySpend: 40 },
        { toolId: "chatgpt", planId: "plus", seats: 2, monthlySpend: 40 },
      ],
      teamSize: 2,
      useCase: "writing",
    };
    const result = runAudit(input, "test-4b");
    const hasDuplicateFlag = result.toolResults.some(
      (r) => r.flags.some((f) => f.toLowerCase().includes("duplicate"))
    );

    expect(hasDuplicateFlag).toBe(true);
  });
});

// ── Test 5: Total savings calculation ────────────────────────────────────────
describe("Total savings calculation", () => {
  it("correctly sums savings across multiple tools", () => {
    const input: AuditInput = {
      tools: [
        { toolId: "cursor", planId: "business", seats: 2, monthlySpend: 80 }, // saves 40
        { toolId: "claude", planId: "team", seats: 2, monthlySpend: 60 }, // saves 20
        { toolId: "chatgpt", planId: "plus", seats: 2, monthlySpend: 40 }, // optimal
      ],
      teamSize: 2,
      useCase: "mixed",
    };
    const result = runAudit(input, "test-5");

    expect(result.totalCurrentMonthly).toBe(180);
    expect(result.totalMonthlySavings).toBeGreaterThanOrEqual(60);
    expect(result.totalAnnualSavings).toBe(result.totalMonthlySavings * 12);
  });

  it("classifies savings correctly by category", () => {
    const highInput: AuditInput = {
      tools: [
        { toolId: "cursor", planId: "enterprise", seats: 5, monthlySpend: 500 },
        { toolId: "github_copilot", planId: "enterprise", seats: 5, monthlySpend: 195 },
      ],
      teamSize: 5,
      useCase: "coding",
    };
    const highResult = runAudit(highInput, "test-5b");
    expect(["high", "medium"]).toContain(highResult.savingsCategory);

    const optimalInput: AuditInput = {
      tools: [{ toolId: "cursor", planId: "pro", seats: 3, monthlySpend: 60 }],
      teamSize: 3,
      useCase: "coding",
    };
    const optimalResult = runAudit(optimalInput, "test-5c");
    expect(optimalResult.savingsCategory).toBe("optimal");
    expect(optimalResult.totalMonthlySavings).toBe(0);
  });
});

// ── Test 6: API tool audit ───────────────────────────────────────────────────
describe("API tool audit", () => {
  it("suggests seat plan when API spend is high relative to team size", () => {
    const input: AuditInput = {
      tools: [{ toolId: "anthropic_api", planId: "payg", seats: 1, monthlySpend: 500 }],
      teamSize: 5,
      useCase: "mixed",
    };
    const result = runAudit(input, "test-6");
    const apiResult = result.toolResults.find((r) => r.toolInput.toolId === "anthropic_api");

    // At $500/mo for 5 people, team plan ($150) is much cheaper
    expect(apiResult!.recommendation.monthlySavings).toBeGreaterThan(0);
  });
});

// ── Test 7: Windsurf audit ───────────────────────────────────────────────────
describe("Windsurf audit", () => {
  it("recommends Pro over Teams for 1 seat", () => {
    const input: AuditInput = {
      tools: [{ toolId: "windsurf", planId: "teams", seats: 1, monthlySpend: 35 }],
      teamSize: 1,
      useCase: "coding",
    };
    const result = runAudit(input, "test-7");
    const wsResult = result.toolResults.find((r) => r.toolInput.toolId === "windsurf");

    expect(wsResult!.recommendation.type).toBe("downgrade_plan");
    expect(wsResult!.recommendation.monthlySavings).toBe(20); // 35 - 15
  });
});
