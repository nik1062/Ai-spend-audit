"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

const TOOLS_SCROLLING = ["Cursor", "GitHub Copilot", "Claude", "ChatGPT", "Gemini", "Windsurf"];

export default function HomePage() {
  const [toolIdx, setToolIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setToolIdx((i) => (i + 1) % TOOLS_SCROLLING.length);
        setVisible(true);
      }, 300);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-[#2a2a3a] px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display, sans-serif)" }}>
          <span style={{ color: "#00e5a0" }}>spend</span>lens
        </span>
        <div className="flex items-center gap-2 text-sm text-[#8888aa]">
          <span>by</span>
          <a href="https://credex.rocks" target="_blank" rel="noopener noreferrer"
            className="text-[#e8e4d9] hover:text-[#00e5a0] transition-colors font-bold">
            credex
          </a>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#2a2a3a] text-xs text-[#8888aa] mb-10 fade-in">
          <span className="w-2 h-2 rounded-full bg-[#00e5a0] pulse-green inline-block" />
          Free audit · No login · 2 minutes
        </div>

        <h1
          className="text-5xl md:text-7xl font-black mb-6 fade-in-1 leading-none tracking-tight"
          style={{ fontFamily: "var(--font-display, sans-serif)" }}
        >
          Stop guessing
          <br />
          what{" "}
          <span style={{ color: "#00e5a0", transition: "color 0.3s", display: "inline-block" }}>
            <span style={{ opacity: visible ? 1 : 0, transition: "opacity 0.3s" }}>
              {TOOLS_SCROLLING[toolIdx]}
            </span>
          </span>
          <br />
          actually costs
        </h1>

        <p className="text-lg md:text-xl text-[#8888aa] max-w-xl mb-3 fade-in-2 leading-relaxed">
          Most startups overpay by{" "}
          <strong className="text-[#e8e4d9]">$300–$800/mo</strong> on AI tools.
          <br />SpendLens tells you exactly where — and exactly how to fix it.
        </p>
        <p className="text-xs text-[#555570] mb-12 fade-in-2">
          Email captured after value is shown, never before.
        </p>

        <Link
          href="/audit"
          className="fade-in-3 inline-flex items-center gap-3 px-8 py-4 text-[#0a0a0f] font-bold text-base rounded-md hover:scale-105 active:scale-95 transition-transform"
          style={{ background: "#00e5a0", fontFamily: "var(--font-display, sans-serif)" }}
        >
          Audit my AI spend →
        </Link>

        <div className="mt-16 fade-in-4 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl w-full">
          {[
            { stat: "$480/mo", label: "Average savings found" },
            { stat: "8 tools", label: "Tools in the audit engine" },
            { stat: "2 min", label: "To complete your audit" },
          ].map(({ stat, label }) => (
            <div key={label} className="card px-5 py-4 text-left">
              <div className="text-2xl font-bold mb-1" style={{ color: "#00e5a0", fontFamily: "var(--font-display, sans-serif)" }}>
                {stat}
              </div>
              <div className="text-xs text-[#8888aa]">{label}</div>
            </div>
          ))}
        </div>

        <div className="mt-20 fade-in-5 max-w-xl w-full text-left">
          <h2 className="text-xs text-[#555570] uppercase tracking-widest mb-6">How it works</h2>
          {[
            { n: "01", t: "Input your AI tools, plans, seats, and team size" },
            { n: "02", t: "Our rule-based engine audits each tool against current pricing" },
            { n: "03", t: "Get per-tool breakdowns with exact savings and reasons" },
            { n: "04", t: "Save your report — if savings are $500+/mo, Credex can help you capture more" },
          ].map(({ n, t }) => (
            <div key={n} className="flex gap-4 py-4 border-b border-[#1a1a25] last:border-0">
              <span className="text-[#00e5a0] font-bold text-sm w-6 shrink-0 mt-0.5">{n}</span>
              <p className="text-sm text-[#8888aa] leading-relaxed">{t}</p>
            </div>
          ))}
        </div>

        <p className="mt-16 text-xs text-[#555570] fade-in-5">
          Pricing data verified from official vendor pages · May 2026
        </p>
      </main>

      <footer className="border-t border-[#2a2a3a] px-6 py-4 flex items-center justify-between text-xs text-[#555570]">
        <span>SpendLens by Credex</span>
        <span>credex.rocks</span>
      </footer>
    </div>
  );
}
