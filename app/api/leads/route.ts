import { NextRequest, NextResponse } from "next/server";

// Simple in-memory lead store (replace with Supabase in production)
const leads: object[] = [];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, company, role, auditId, teamSize, monthlySavings, honeypot } = body;

    // Honeypot bot check
    if (honeypot) {
      return NextResponse.json({ success: true }); // Silently accept
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    // Store lead
    const lead = {
      id: Date.now().toString(),
      email,
      company: company || null,
      role: role || null,
      auditId,
      teamSize,
      monthlySavings,
      capturedAt: new Date().toISOString(),
      isHighValue: monthlySavings >= 500,
    };

    leads.push(lead);

    // Send confirmation email if Resend API key is set
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: "SpendLens <noreply@spendlens.com>",
            to: [email],
            subject: "Your AI Spend Audit is ready",
            html: `
              <div style="font-family: monospace; max-width: 600px; margin: 0 auto; padding: 24px;">
                <h2 style="color: #0f172a;">Your AI Spend Audit</h2>
                <p>Thanks for auditing your AI tool spend with SpendLens.</p>
                ${
                  monthlySavings >= 500
                    ? `<p><strong>We identified $${monthlySavings}/mo in savings for your team.</strong> A Credex advisor will reach out within 48 hours to show you how to capture more through discounted AI credits.</p>`
                    : `<p>Your audit found $${monthlySavings}/mo in potential savings. We'll notify you when new optimizations apply to your stack.</p>`
                }
                <p>View your audit: <a href="${process.env.NEXT_PUBLIC_URL}/results/${auditId}">${process.env.NEXT_PUBLIC_URL}/results/${auditId}</a></p>
                <hr style="border: 1px solid #e2e8f0; margin: 24px 0;" />
                <p style="color: #64748b; font-size: 12px;">SpendLens by Credex · credex.rocks</p>
              </div>
            `,
          }),
        });
      } catch {
        // Email failure is non-blocking
      }
    }

    return NextResponse.json({ success: true, isHighValue: lead.isHighValue });
  } catch (error) {
    console.error("Lead capture error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
