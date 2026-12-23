# Test Report — LEO Catering ERP

## Automated Verification Summary (2026-12-23)

| Check | Command | Result |
|---|---|---|
| TypeScript Strict Check | `node node_modules/typescript/bin/tsc -b --noEmit` | **PASS** (`TSC=0`, 0 errors) |
| Unit Tests (Vitest) | `node node_modules/vitest/vitest.mjs run` | **PASS** (`TEST=0`, 17/17 passed, 1.28s) |
| Linter (oxlint) | `node node_modules/oxlint/bin/oxlint` | **PASS** (`LINT=0`, 0 errors, 27 minor warnings) |
| Production Build (Vite) | `node node_modules/vite/bin/vite.js build` | **PASS** (`BUILD=0`, built in 1.54s) |

## Unit Tests Verified (`src/tests/domain.test.ts`)
- Compatible weight unit conversion (`1.5 kg` → `1500 g`)
- Compatible volume unit conversion (`250 ml` → `0.25 l`)
- Refusal of blind weight-to-volume conversion (`1 kg` → `l`)
- Recipe scaling & shortage detection (`1.5 × 500 ÷ 10 = 75 kg`, shortage = `35 kg`)
- Costing engine zero-denominator safety
- Quotation math (subtotal, discount, tax, grand total, 30% advance)
- Stock reservation limit prevention
- Negative stock consumption prevention
- Payment allocation limit validation
- Refund eligibility limit validation
- Balanced journal entry validation
- Staff shift overlap conflict detection
- Equipment over-allocation conflict detection
- Vehicle schedule overlap conflict detection
- Single active sidebar route resolution (`resolveActiveNavPath`)
- CSV formula injection sanitization
- Backup payload schema validation

## Environment Note
Because the workspace directory name contains `&` (`Catering Order & Event Management Software`), Windows npm `.bin/*.cmd` shims split on `&`. Commands were executed directly via `node node_modules/...`. Running from a directory without `&` enables standard `npm run <script>` invocations.

## Not Executed in This Session
- Playwright E2E browser automation (not installed in this workspace).
- Live Vercel remote deployment (not authorized).
