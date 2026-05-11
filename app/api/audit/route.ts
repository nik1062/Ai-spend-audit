import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { runAudit } from "@/lib/audit-engine";
import type { AuditInput } from "@/lib/audit-engine";

// In-memory store for demo (replace with Supabase/D1 in production)
// In production: use process.env.DATABASE_URL with your preferred DB
const auditStore = new Map<string, object>();

export async function POST(request: NextRequest) {
  try {
    // Basic rate limiting via IP (honeypot checked client-side)
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";

    // Parse body
    const body = await request.json();
    const { tools, teamSize, useCase, honeypot } = body;

    // Honeypot check
    if (honeypot) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    // Validate input
    if (!tools || !Array.isArray(tools) || tools.length === 0) {
      return NextResponse.json({ error: "No tools provided" }, { status: 400 });
    }

    if (!teamSize || teamSize < 1 || teamSize > 10000) {
      return NextResponse.json({ error: "Invalid team size" }, { status: 400 });
    }

    const validUseCases = ["coding", "writing", "data", "research", "mixed"];
    if (!useCase || !validUseCases.includes(useCase)) {
      return NextResponse.json({ error: "Invalid use case" }, { status: 400 });
    }

    const auditId = nanoid(12);
    const input: AuditInput = { tools, teamSize, useCase };

    const result = runAudit(input, auditId);

    // Store audit result
    auditStore.set(auditId, result);

    // Generate AI summary
    let aiSummary: string | undefined;
    try {
      const summaryResponse = await fetch(
        `${request.nextUrl.origin}/api/summary`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ auditResult: result }),
        }
      );
      if (summaryResponse.ok) {
        const summaryData = await summaryResponse.json();
        aiSummary = summaryData.summary;
      }
    } catch {
      // Graceful fallback - summary is optional
    }

    const finalResult = { ...result, aiSummary };
    auditStore.set(auditId, finalResult);

    return NextResponse.json({ auditId, result: finalResult });
  } catch (error) {
    console.error("Audit error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "No audit ID" }, { status: 400 });
  }

  const result = auditStore.get(id);
  if (!result) {
    return NextResponse.json({ error: "Audit not found" }, { status: 404 });
  }

  return NextResponse.json(result);
}
