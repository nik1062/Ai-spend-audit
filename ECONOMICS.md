# ECONOMICS.md

## What a Converted Lead Is Worth to Credex

Credex sells discounted AI credits at 30–50% below retail. If a startup is spending $800/mo on Cursor Business (retail) and Credex can supply equivalent credits at $480/mo, the customer saves $320/mo and Credex captures a margin on the $480 transaction.

Assumptions:
- Average deal size (annual credits): $6,000–$15,000 (startup buying 1 year of Cursor/Claude credits at discount)
- Gross margin on credits: 15–25% (estimated based on typical software reseller margins)
- Average annual gross profit per customer: $900–$3,750
- Midpoint estimate: **$1,800 gross profit per converted customer per year**

This is conservative. Enterprise accounts (>20 seats, multiple tools) could be 5–10× this.

---

## CAC by Channel

| Channel | Cost per Lead | Expected Conversion: Lead → Consultation | Expected Conversion: Consultation → Purchase | CAC |
|---------|-------------|------------------------------------------|----------------------------------------------|-----|
| HN Show HN launch | ~$0 (time only) | 8% of audits → email capture, 5% of emails → consultation | 20% consultation → purchase | ~$0 cash, ~$500 time |
| Founder X/Twitter outreach | ~$0 (30 min/week) | 15% direct DM → audit, 10% audit → consultation | 20% | ~$0 cash, ~$300 time |
| Vendor co-marketing (Cursor banner) | Revenue share or $0 | 8% of banner clicks → audit, 6% → consultation | 25% (warm audience) | $0–$200 (rev share) |
| LinkedIn ads (scale phase) | $40–60/click, 3% → audit | 10% audit → consultation | 20% | ~$2,000–$3,000 |

For the organic channels, CAC is effectively $0 cash (founder time only). This is why the first 90 days should be 100% organic — the unit economics are extraordinary.

---

## Conversion Funnel

```
Landing page visitor
  → Audit started: 35% (high intent traffic from HN/X)
  → Audit completed: 70% of started (form is short, value is clear)
  → Email captured: 30% of completed (conditional on seeing results first)
  → Consultation booked (>$500/mo savings cases): 15% of emails captured
  → Credit purchase: 20% of consultations

Implied overall: 100 visitors → 35 start → 24 complete → 7 email → 1 consultation → 0.2 purchases
```

So: **500 audits completed → ~15 consultations → ~3 purchases → ~$5,400 gross profit**

At 500 audits/month (achievable by month 3 with compound growth from shares), the funnel generates ~3 customers/month at $1,800 GP each = $5,400/mo GP.

---

## What Would Have to Be True for $1M ARR in 18 Months

$1M ARR = $83,333/mo revenue. At 20% gross margin on credits, this requires ~$417K/mo in credit volume sold.

Scenario math:
- Average customer: $8,000/year in credits = $667/mo revenue to Credex
- Customers needed for $1M ARR: **125 active customers**
- Consultations needed (at 20% close): 625
- Emails needed (at 15% consultation rate): 4,167
- Audits needed (at 30% email capture): 13,890 total audits over 18 months = ~770 audits/month by month 18

Required growth:
- Month 1: 100 audits (HN launch)
- Month 6: 300 audits/month (word of mouth + Credex vendor co-marketing)
- Month 12: 500 audits/month (SEO starting to work, referral loop established)
- Month 18: 770 audits/month

This is plausible if: (1) the HN launch works, (2) at least one vendor co-marketing deal closes in months 3–6, and (3) the shareable URL creates a viral loop (each audit gets shared to 0.3 new potential users on average → compound growth).

**The biggest risk to $1M ARR is not the funnel — it's that Credex needs a scalable credit supply pipeline matching customer demand. The tool can generate leads faster than Credex can source inventory. That's a good problem to have, but it's the constraint.**

---

## Rough P&L at Month 18 (Steady State)

| Item | Monthly |
|------|---------|
| Credit revenue | $83,333 |
| COGS (credits purchased) | ~$66,667 (80% of revenue) |
| Gross profit | ~$16,667 |
| Tool operating costs (Vercel, Anthropic API, Resend) | ~$200 |
| Founder/sales time (2 hrs/week at $150/hr) | ~$1,200 |
| **Net contribution** | **~$15,267/mo** |

This excludes Credex's other distribution costs and team overhead. The tool itself is extremely low-cost to operate — the main variable cost is Anthropic API calls for summaries (~$0.002 per audit = $1.54/month at 770 audits).
