"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuditStore } from "@/lib/store";
import type { AuditResult } from "@/lib/audit-engine";

function SavingsChip({ amount }: { amount: number }) {
  if (amount <= 0) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-[#1a1a25] text-[#555570]">
      optimal
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold" style={{ background: "rgba(0,229,160,0.1)", color: "#00e5a0" }}>
      save ${amount}/mo
    </span>
  );
}

function ConfidenceDot({ confidence }: { confidence: "high" | "medium" | "low" }) {
  const colors = { high: "#00e5a0", medium: "#f59e0b", low: "#8888aa" };
  return (
    <span className="inline-flex items-center gap-1 text-xs text-[#555570]">
      <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: colors[confidence] }} />
      {confidence} confidence
    </span>
  );
}

function LeadCapture({ auditId, monthlySavings }: { auditId: string; monthlySavings: number }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company, role, auditId, monthlySavings }),
      });
      if (!res.ok) throw new Error("Failed to save");
      setSubmitted(true);
    } catch {
      setError("Couldn't save your report. Try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="card p-6 text-center">
        <div className="text-2xl mb-2">✓</div>
        <p className="font-bold text-[#00e5a0] mb-1">Report saved</p>
        <p className="text-sm text-[#8888aa]">
          {monthlySavings >= 500
            ? "A Credex advisor will reach out within 48 hours to show you how to capture the full savings through discounted AI credits."
            : "We'll notify you when new optimizations apply to your stack."}
        </p>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <h3 className="font-bold mb-1" style={{ fontFamily: "var(--font-display, sans-serif)" }}>
        {monthlySavings >= 500
          ? "Capture your $" + monthlySavings + "/mo in savings"
          : "Save your audit report"}
      </h3>
      <p className="text-xs text-[#8888aa] mb-4">
        {monthlySavings >= 500
          ? "Enter your email and a Credex advisor will show you how to get the same AI credits at 30–50% off through our B2B marketplace."
          : "Get notified when new optimizations apply to your stack."}
      </p>
      <div className="space-y-2">
        <input
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-[#1a1a25] border border-[#2a2a3a] rounded px-3 py-2 text-sm text-[#e8e4d9] placeholder-[#555570] focus:outline-none focus:border-[#00e5a0] transition-colors"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Company (optional)"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full bg-[#1a1a25] border border-[#2a2a3a] rounded px-3 py-2 text-sm text-[#e8e4d9] placeholder-[#555570] focus:outline-none focus:border-[#00e5a0] transition-colors"
          />
          <input
            type="text"
            placeholder="Role (optional)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-[#1a1a25] border border-[#2a2a3a] rounded px-3 py-2 text-sm text-[#e8e4d9] placeholder-[#555570] focus:outline-none focus:border-[#00e5a0] transition-colors"
          />
        </div>
        {error && <p className="text-xs text-[#ef4444]">{error}</p>}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-2.5 font-bold text-[#0a0a0f] rounded transition-opacity hover:opacity-90 disabled:opacity-50 text-sm"
          style={{ background: "#00e5a0", fontFamily: "var(--font-display, sans-serif)" }}
        >
          {loading ? "Saving…" : monthlySavings >= 500 ? "Get my savings plan →" : "Save report →"}
        </button>
        <p className="text-xs text-center text-[#555570]">No spam. Unsubscribe anytime.</p>
      </div>
    </div>
  );
}

function CredexPromo({ savings }: { savings: number }) {
  if (savings < 500) return null;
  return (
    <div className="rounded-md p-5 mb-6" style={{ background: "rgba(0,229,160,0.05)", border: "1px solid rgba(0,229,160,0.2)" }}>
      <div className="flex items-start gap-3">
        <div className="text-2xl">⚡</div>
        <div>
          <p className="font-bold text-[#00e5a0] mb-1" style={{ fontFamily: "var(--font-display, sans-serif)" }}>
            ${savings}/mo found. Credex can capture even more.
          </p>
          <p className="text-sm text-[#8888aa]">
            Credex sources discounted AI credits — Cursor, Claude, ChatGPT — from companies that overforecast.
            The same tools, 30–50% cheaper. Enter your email below and a Credex advisor will walk you through it.
          </p>
        </div>
      </div>
    </div>
  );
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const store = useAuditStore();
  const [result, setResult] = useState<AuditResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("No audit ID provided.");
      setLoading(false);
      return;
    }

    // Attempt to load from store first (works for the user who just ran the audit)
    if (store.lastResult && store.lastResult.id === id) {
      setResult(store.lastResult);
      setLoading(false);
      return;
    }

    // Fallback: Try fetching from API (won't work on GitHub Pages but keeps code compatible)
    fetch(`/api/audit?id=${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setResult(data);
      })
      .catch(() => setError("Audit not found in this browser. Reports are saved locally."))
      .finally(() => setLoading(false));
  }, [id, store.lastResult]);

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/results?id=${id}` : "";

  const copyLink = () => {
    if (shareUrl) navigator.clipboard.writeText(shareUrl);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#00e5a0] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[#8888aa]">Running audit…</p>
        </div>
      </div>
    );
  }

  if (error || !result || !id) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center">
        <div>
          <p className="text-[#ef4444] mb-4">Audit not found or expired.</p>
          <Link href="/audit" className="text-sm text-[#00e5a0] hover:underline">Start a new audit →</Link>
        </div>
      </div>
    );
  }

  const totalAnnual = result.totalAnnualSavings;
  const isHighSavings = result.totalMonthlySavings >= 500;
  const isOptimal = result.savingsCategory === "optimal";

  return (
    <div className="min-h-screen">
      <nav className="border-b border-[#2a2a3a] px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display, sans-serif)" }}>
          <span style={{ color: "#00e5a0" }}>spend</span>lens
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={copyLink}
            className="text-xs text-[#8888aa] hover:text-[#e8e4d9] transition-colors border border-[#2a2a3a] px-3 py-1.5 rounded"
          >
            Share this audit ↗
          </button>
          <Link href="/audit" className="text-xs text-[#00e5a0] hover:underline">
            New audit
          </Link>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Hero savings */}
        <div className="card p-6 mb-6 fade-in" style={isHighSavings ? { borderColor: "rgba(0,229,160,0.3)" } : {}}>
          <p className="text-xs text-[#555570] uppercase tracking-widest mb-3">Audit complete</p>
          {isOptimal ? (
            <>
              <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: "var(--font-display, sans-serif)", color: "#00e5a0" }}>
                You&apos;re spending well ✓
              </h1>
              <p className="text-[#8888aa] text-sm">
                Your ${ result.totalCurrentMonthly}/mo stack is well-optimized for your team size and use case. No material savings opportunities found — come back when your stack grows.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-4xl md:text-5xl font-black mb-1" style={{ fontFamily: "var(--font-display, sans-serif)" }}>
                <span style={{ color: "#00e5a0" }}>${result.totalMonthlySavings.toLocaleString()}</span>
                <span className="text-xl text-[#8888aa] font-normal">/mo overspend</span>
              </h1>
              <p className="text-[#8888aa] text-sm mb-3">
                That&apos;s <strong className="text-[#e8e4d9]">${totalAnnual.toLocaleString()}/year</strong> your team doesn&apos;t need to be spending.
              </p>
              <div className="flex items-center gap-2 text-xs text-[#555570]">
                <span>Current: ${result.totalCurrentMonthly}/mo</span>
                <span>→</span>
                <span className="text-[#e8e4d9]">Optimized: ${result.totalRecommendedMonthly}/mo</span>
              </div>
            </>
          )}
        </div>

        {/* Credex promo for high savings */}
        <CredexPromo savings={result.totalMonthlySavings} />

        {/* AI Summary */}
        {result.aiSummary && (
          <div className="card p-5 mb-6 fade-in-1">
            <p className="text-xs text-[#555570] uppercase tracking-widest mb-3">AI Summary</p>
            <p className="text-sm text-[#8888aa] leading-relaxed italic">&ldquo;{result.aiSummary}&rdquo;</p>
          </div>
        )}

        {/* Per-tool breakdown */}
        <div className="mb-6 fade-in-2">
          <h2 className="text-xs text-[#555570] uppercase tracking-widest mb-4">Per-Tool Breakdown</h2>
          <div className="space-y-3">
            {result.toolResults.map((r, idx) => (
              <div key={idx} className="card p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="font-bold text-sm" style={{ fontFamily: "var(--font-display, sans-serif)" }}>
                      {r.toolName}
                    </span>
                    <span className="text-xs text-[#555570] ml-2">{r.currentPlanName} · {r.toolInput.seats} seat{r.toolInput.seats > 1 ? "s" : ""}</span>
                  </div>
                  <SavingsChip amount={r.recommendation.monthlySavings} />
                </div>

                <div className="flex items-center gap-3 text-xs text-[#555570] mb-3">
                  <span>${r.currentMonthlyCost}/mo current</span>
                  {r.recommendation.monthlySavings > 0 && (
                    <>
                      <span>→</span>
                      <span className="text-[#e8e4d9]">${r.recommendation.estimatedMonthlyCost}/mo optimized</span>
                    </>
                  )}
                </div>

                <div className="rounded p-3 mb-2" style={{ background: "#1a1a25" }}>
                  <p className="text-xs font-bold text-[#e8e4d9] mb-1">{r.recommendation.title}</p>
                  <p className="text-xs text-[#8888aa] leading-relaxed">{r.recommendation.reason}</p>
                </div>

                <div className="flex items-center justify-between">
                  <ConfidenceDot confidence={r.recommendation.confidence} />
                  {r.recommendation.annualSavings > 0 && (
                    <span className="text-xs text-[#555570]">
                      ${r.recommendation.annualSavings.toLocaleString()}/yr saved
                    </span>
                  )}
                </div>

                {r.flags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {r.flags.map((flag) => (
                      <span key={flag} className="text-xs px-2 py-0.5 rounded" style={{ background: "rgba(245,158,11,0.1)", color: "#f59e0b" }}>
                        ⚠ {flag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Lead capture */}
        <div className="fade-in-3 mb-6">
          <LeadCapture auditId={id} monthlySavings={result.totalMonthlySavings} />
        </div>

        {/* Optimal fallback CTA */}
        {isOptimal && (
          <div className="card p-5 fade-in-3 text-center">
            <p className="text-sm text-[#8888aa] mb-3">
              Stack grows? Plans change? Come back and re-audit anytime.
            </p>
            <Link href="/audit" className="text-sm text-[#00e5a0] hover:underline">
              Start a new audit →
            </Link>
          </div>
        )}

        {/* Share */}
        <div className="fade-in-4 card p-4 text-center">
          <p className="text-xs text-[#555570] mb-2">Share this audit (email & company stripped from public view)</p>
          <div className="flex items-center gap-2 bg-[#1a1a25] rounded px-3 py-2">
            <span className="text-xs text-[#8888aa] flex-1 truncate">{shareUrl}</span>
            <button onClick={copyLink} className="text-xs text-[#00e5a0] hover:underline shrink-0">Copy</button>
          </div>
        </div>

        <p className="text-xs text-center text-[#555570] mt-6">
          Audit ID: {id} · Pricing data verified May 2026 · SpendLens by Credex
        </p>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#00e5a0] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[#8888aa]">Loading…</p>
        </div>
      </div>
    }>
      <ResultsContent />
    </Suspense>
  );
}