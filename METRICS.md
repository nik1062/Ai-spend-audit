# METRICS.md

## North Star Metric

**Qualified leads generated per week** — defined as: email captures from audits showing ≥$100/mo in savings.

**Why this metric and not others:**
SpendLens is a lead-generation asset for Credex, not a consumer product. DAU is the wrong metric — most users audit once and don't return. Total audits is a vanity metric — an audit with $0 savings and no email capture has zero business value. "Qualified leads" filters for the users who are (a) overspending, (b) engaged enough to share their email, and (c) worth a follow-up.

This metric is also directly tied to revenue: qualified lead → consultation → credit purchase.

---

## 3 Input Metrics That Drive the North Star

### 1. Audit completion rate
*Audits completed ÷ Audits started*

Target: ≥70%. If this drops below 50%, the form is too long or confusing. The form currently has one page with 3–6 rows — if users abandon on the form, simplify to 3 required fields and make the rest optional.

### 2. Email capture rate (conditioned on savings found)
*Email captures ÷ Audits showing ≥$100/mo savings*

Target: ≥35%. This is the "value delivery" metric. If users see real savings and still don't give their email, either the results page isn't credible, the email ask is too early, or the form is friction-heavy. A/B test: remove company + role fields, ask only for email.

### 3. Savings distribution
*% of completed audits showing ≥$500/mo savings*

Target: ≥15%. If this is low, either the user base is already well-optimized (unlikely) or the audit engine is under-recommending savings (likely, because conservative recommendations are safer). Review audit logic quarterly against updated pricing.

---

## What to Instrument First

In order of priority:

1. **`audit_started`** — when user clicks "Audit my AI spend →" on landing page
2. **`audit_completed`** — when audit result is returned with auditId
3. **`lead_captured`** — when email is submitted; attach `monthlySavings` and `savingsCategory`
4. **`audit_shared`** — when share URL is copied
5. **`credex_cta_clicked`** — when user clicks "Get my savings plan" on results page (only shown for ≥$500/mo)

Tool: PostHog (free tier covers this volume; self-hosted or cloud).

Funnel to track: `audit_started → audit_completed → lead_captured → credex_cta_clicked`

---

## Pivot Trigger

If after 30 days and 200+ completed audits:

**Email capture rate < 15%** → The results page isn't delivering enough value, or users don't trust the savings numbers. Action: add source citations directly to the results page ("based on Cursor pricing page, May 2026"). Consider a "verify this" link next to each savings number.

**Qualified leads per week < 3 after week 4** → Either traffic is too low (distribution problem, not product problem) or savings found per audit is too low (audit engine problem). Diagnose by checking: if avg savings per audit is >$200 but leads are low, it's an email capture problem. If avg savings is <$100, the target audience is already well-optimized — try targeting larger teams (10+ engineers) where plan choices have more impact.

**The metric that would trigger a pause on this tool entirely:** If 90 days in, zero of the qualified leads convert to a Credex credit purchase consultation. That means either the Credex sales motion isn't built for this lead type, or the tool is attracting users who audit but aren't buyers (e.g. students, researchers, competitors).
