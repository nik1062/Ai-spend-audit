# TESTS.md

All tests are in `__tests__/audit-engine.test.ts` and run with Vitest.

## How to Run

```bash
npm test
# or
npx vitest run
```

All 11 tests pass as of submission.

---

## Test Coverage

### File: `__tests__/audit-engine.test.ts`

| # | Test Name | What It Covers |
|---|-----------|---------------|
| 1 | `recommends downgrade from Business to Pro for ≤3 seats` | Cursor Business plan at 2 seats → downgrade to Pro, exact savings ($40/mo) |
| 2 | `flags coding tool for non-coding use case` | Cursor Pro for a writing team → switch_tool recommendation to Claude |
| 3 | `recommends Individual over Business for ≤2 seats` | GitHub Copilot Business at 1 seat → downgrade to Individual, saves $9/mo |
| 4 | `recommends dropping Copilot entirely for non-coding use case` | GitHub Copilot for a writing team → switch_tool, full $20/mo savings |
| 5 | `recommends Pro over Team for ≤2 seats` | Claude Team at 2 seats → downgrade to Pro, saves $20/mo, $240/yr |
| 6 | `flags redundant coding tool when both Cursor and GitHub Copilot are active` | Overlap detection: paying for 2 coding IDEs → one flagged as redundant |
| 7 | `flags both Claude and ChatGPT as duplicate general AI tools` | Overlap detection: paying for Claude Pro + ChatGPT Plus → duplicate flag |
| 8 | `correctly sums savings across multiple tools` | Multi-tool audit: total current = $180, savings ≥ $60, annual = 12× monthly |
| 9 | `classifies savings correctly by category` | High spend → "high" or "medium"; optimal spend → "optimal", $0 savings |
| 10 | `suggests seat plan when API spend is high relative to team size` | $500/mo Anthropic API for 5-person team → seat plan recommended |
| 11 | `recommends Pro over Teams for 1 seat` | Windsurf Teams at 1 seat → downgrade to Pro, saves $20/mo |

---

## Audit Engine Coverage

The tests cover:
- **6 of 8 tools** individually: Cursor, GitHub Copilot, Claude, ChatGPT (via overlap), Anthropic API, Windsurf
- **All 4 recommendation types** in happy paths: `downgrade_plan`, `switch_tool`, `optimal`, overlap-triggered `switch_tool`
- **Both overlap scenarios**: coding IDE overlap, general AI assistant overlap
- **Savings math**: per-tool savings, annual savings (12×), total rollup, category classification
- **Use case mismatch**: coding tools for non-coding teams

## Notes

- Tests do **not** cover the API routes or React components — those require integration/e2e tests (Playwright) which are out of scope for an MVP
- The audit engine is pure TypeScript with no I/O, making it trivially unit-testable
- Tests run in ~500ms on Node 22
