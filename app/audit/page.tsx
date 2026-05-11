"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuditStore } from "@/lib/store";
import { TOOLS, type ToolId, type UseCase } from "@/lib/pricing";

const USE_CASES: { id: UseCase; label: string; desc: string }[] = [
  { id: "coding", label: "Coding", desc: "Writing & reviewing code" },
  { id: "writing", label: "Writing", desc: "Docs, content, comms" },
  { id: "data", label: "Data", desc: "Analysis, reports, SQL" },
  { id: "research", label: "Research", desc: "Synthesis, summarization" },
  { id: "mixed", label: "Mixed", desc: "A bit of everything" },
];

interface ToolRowState {
  toolId: ToolId;
  planId: string;
  seats: number;
  monthlySpend: number;
}

const DEFAULT_ROWS: ToolRowState[] = [
  { toolId: "cursor", planId: "pro", seats: 1, monthlySpend: 20 },
];

export default function AuditPage() {
  const router = useRouter();
  const store = useAuditStore();
  const [rows, setRows] = useState<ToolRowState[]>(
    store.tools.length > 0
      ? store.tools.map((t) => ({
          toolId: t.toolId,
          planId: t.planId,
          seats: t.seats,
          monthlySpend: t.monthlySpend,
        }))
      : DEFAULT_ROWS
  );
  const [teamSize, setTeamSize] = useState(store.teamSize);
  const [useCase, setUseCase] = useState<UseCase>(store.useCase);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [honeypot, setHoneypot] = useState(""); // bot trap

  const addRow = () => {
    // Find a tool not yet added
    const usedTools = new Set(rows.map((r) => r.toolId));
    const nextTool = Object.keys(TOOLS).find((t) => !usedTools.has(t as ToolId)) as ToolId | undefined;
    if (!nextTool) return;
    const defaultPlan = TOOLS[nextTool].plans[1] ?? TOOLS[nextTool].plans[0];
    setRows((prev) => [
      ...prev,
      { toolId: nextTool, planId: defaultPlan.id, seats: 1, monthlySpend: defaultPlan.pricePerSeat },
    ]);
  };

  const removeRow = (idx: number) => setRows((prev) => prev.filter((_, i) => i !== idx));

  const updateRow = (idx: number, key: keyof ToolRowState, value: string | number) => {
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const updated = { ...row, [key]: value };
        // Auto-calculate spend when tool/plan/seats change
        if (key === "toolId") {
          const tool = TOOLS[value as ToolId];
          const firstPlan = tool?.plans[1] ?? tool?.plans[0];
          updated.planId = firstPlan?.id ?? "";
          updated.monthlySpend = (firstPlan?.pricePerSeat ?? 0) * updated.seats;
        }
        if (key === "planId") {
          const plan = TOOLS[updated.toolId]?.plans.find((p) => p.id === value);
          if (plan && plan.pricePerSeat > 0) {
            updated.monthlySpend = plan.pricePerSeat * updated.seats;
          }
        }
        if (key === "seats") {
          const plan = TOOLS[updated.toolId]?.plans.find((p) => p.id === updated.planId);
          if (plan && plan.pricePerSeat > 0) {
            updated.monthlySpend = plan.pricePerSeat * (value as number);
          }
        }
        return updated;
      })
    );
  };

  const totalMonthly = rows.reduce((s, r) => s + (r.monthlySpend || 0), 0);

  const handleSubmit = useCallback(async () => {
    if (rows.length === 0) {
      setError("Add at least one AI tool to audit.");
      return;
    }
    if (honeypot) return; // bot

    setLoading(true);
    setError("");

    // Persist to store
    store.setTeamSize(teamSize);
    store.setUseCase(useCase);
    
    try {
      // Import runAudit and nanoid dynamically for client-side execution
      const { runAudit, encodeAuditInput } = await import("@/lib/audit-engine");
      const { nanoid } = await import("nanoid");
      
      const auditId = nanoid(12);
      const input = { tools: rows, teamSize, useCase };
      const result = runAudit(input, auditId);
      
      // Encode input for the URL to support sharing on static hosts
      const encodedData = encodeAuditInput(input);

      // AI Summary fallback (as /api/summary won't work on GitHub Pages)
      result.aiSummary = `Our engine detected $${result.totalMonthlySavings.toLocaleString()}/mo in potential savings across ${rows.length} tools. Focus on consolidating overlapping coding assistants and right-sizing seats for your ${teamSize}-person team.`;

      store.setLastResult(result);
      router.push(`/results?id=${auditId}${encodedData ? `&data=${encodedData}` : ""}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }, [rows, teamSize, useCase, honeypot, store, router]);

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-[#2a2a3a] px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display, sans-serif)" }}>
          <span style={{ color: "#00e5a0" }}>spend</span>lens
        </Link>
        <span className="text-xs text-[#555570]">Step 1 of 1 · Takes ~2 min</span>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2 fade-in" style={{ fontFamily: "var(--font-display, sans-serif)" }}>
          Your AI Tool Stack
        </h1>
        <p className="text-sm text-[#8888aa] mb-10 fade-in-1">
          Add every AI tool your team pays for. We&apos;ll handle the math.
        </p>

        {/* Team context */}
        <div className="card p-5 mb-6 fade-in-1">
          <h2 className="text-xs text-[#555570] uppercase tracking-widest mb-4">Team Context</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#8888aa] mb-2">Total team size</label>
              <input
                type="number"
                min={1}
                max={10000}
                value={teamSize}
                onChange={(e) => setTeamSize(Number(e.target.value))}
                className="w-full bg-[#1a1a25] border border-[#2a2a3a] rounded px-3 py-2 text-sm text-[#e8e4d9] focus:outline-none focus:border-[#00e5a0] transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs text-[#8888aa] mb-2">Primary use case</label>
              <select
                value={useCase}
                onChange={(e) => setUseCase(e.target.value as UseCase)}
                className="w-full bg-[#1a1a25] border border-[#2a2a3a] rounded px-3 py-2 text-sm text-[#e8e4d9] focus:outline-none focus:border-[#00e5a0] transition-colors"
              >
                {USE_CASES.map((uc) => (
                  <option key={uc.id} value={uc.id}>
                    {uc.label} — {uc.desc}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tool rows */}
        <div className="space-y-3 mb-4 fade-in-2">
          {rows.map((row, idx) => {
            const tool = TOOLS[row.toolId];
            const plan = tool?.plans.find((p) => p.id === row.planId);
            const isAPITool = ["anthropic_api", "openai_api"].includes(row.toolId);

            return (
              <div key={idx} className="card p-4">
                <div className="grid grid-cols-12 gap-3 items-start">
                  {/* Tool selector */}
                  <div className="col-span-4">
                    <label className="block text-xs text-[#555570] mb-1.5">Tool</label>
                    <select
                      value={row.toolId}
                      onChange={(e) => updateRow(idx, "toolId", e.target.value)}
                      className="w-full bg-[#1a1a25] border border-[#2a2a3a] rounded px-2 py-1.5 text-xs text-[#e8e4d9] focus:outline-none focus:border-[#00e5a0] transition-colors"
                    >
                      {Object.values(TOOLS).map((t) => (
                        <option key={t.id} value={t.id} disabled={rows.some((r, i) => i !== idx && r.toolId === t.id)}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Plan selector */}
                  <div className="col-span-3">
                    <label className="block text-xs text-[#555570] mb-1.5">Plan</label>
                    <select
                      value={row.planId}
                      onChange={(e) => updateRow(idx, "planId", e.target.value)}
                      className="w-full bg-[#1a1a25] border border-[#2a2a3a] rounded px-2 py-1.5 text-xs text-[#e8e4d9] focus:outline-none focus:border-[#00e5a0] transition-colors"
                    >
                      {tool?.plans.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Seats */}
                  {!isAPITool && (
                    <div className="col-span-2">
                      <label className="block text-xs text-[#555570] mb-1.5">Seats</label>
                      <input
                        type="number"
                        min={1}
                        max={10000}
                        value={row.seats}
                        onChange={(e) => updateRow(idx, "seats", Number(e.target.value))}
                        className="w-full bg-[#1a1a25] border border-[#2a2a3a] rounded px-2 py-1.5 text-xs text-[#e8e4d9] focus:outline-none focus:border-[#00e5a0] transition-colors"
                      />
                    </div>
                  )}

                  {/* Monthly spend */}
                  <div className={isAPITool ? "col-span-5" : "col-span-2"}>
                    <label className="block text-xs text-[#555570] mb-1.5">
                      {isAPITool ? "Monthly spend ($)" : "$/mo"}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={row.monthlySpend}
                      onChange={(e) => updateRow(idx, "monthlySpend", Number(e.target.value))}
                      className="w-full bg-[#1a1a25] border border-[#2a2a3a] rounded px-2 py-1.5 text-xs text-[#e8e4d9] focus:outline-none focus:border-[#00e5a0] transition-colors"
                    />
                  </div>

                  {/* Remove */}
                  <div className="col-span-1 flex items-end justify-end pb-1">
                    <button
                      onClick={() => removeRow(idx)}
                      className="text-[#555570] hover:text-[#ef4444] transition-colors text-lg leading-none"
                      aria-label="Remove tool"
                    >
                      ×
                    </button>
                  </div>
                </div>

                {/* Plan hint */}
                {plan && plan.pricePerSeat > 0 && !isAPITool && (
                  <p className="text-xs text-[#555570] mt-2">
                    ${plan.pricePerSeat}/seat/mo · {plan.features[0]}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Add tool */}
        {rows.length < Object.keys(TOOLS).length && (
          <button
            onClick={addRow}
            className="w-full card py-3 text-sm text-[#8888aa] hover:text-[#00e5a0] hover:border-[#00e5a0] transition-colors border-dashed fade-in-3"
          >
            + Add another tool
          </button>
        )}

        {/* Honeypot (hidden from real users) */}
        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          style={{ display: "none" }}
          tabIndex={-1}
          autoComplete="off"
        />

        {/* Total + CTA */}
        <div className="mt-8 card p-5 fade-in-4">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-[#8888aa]">Total monthly AI spend</span>
            <span className="text-2xl font-bold" style={{ fontFamily: "var(--font-display, sans-serif)", color: "#00e5a0" }}>
              ${totalMonthly.toLocaleString()}/mo
            </span>
          </div>
          <div className="flex items-center justify-between mb-1 text-xs text-[#555570]">
            <span>Annual run rate</span>
            <span>${(totalMonthly * 12).toLocaleString()}/yr</span>
          </div>
        </div>

        {error && (
          <p className="mt-3 text-sm text-[#ef4444] text-center">{error}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading || rows.length === 0}
          className="mt-4 w-full py-4 font-bold text-[#0a0a0f] rounded-md transition-all hover:opacity-90 active:scale-98 disabled:opacity-50 fade-in-5"
          style={{ background: loading ? "#3a3a5a" : "#00e5a0", fontFamily: "var(--font-display, sans-serif)" }}
        >
          {loading ? "Running audit…" : "Run my audit →"}
        </button>

        <p className="text-xs text-center text-[#555570] mt-3 fade-in-5">
          No account needed · Results load instantly
        </p>
      </div>
    </div>
  );
}
