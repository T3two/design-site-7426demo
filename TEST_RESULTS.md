# Verification record
2026-11-30 — baseline main 6a8617376cfeabf3ecc6b614fb08fa5fe41d33a2; QA run #1 tested setup for head 8c3e728cbbfd1b8fca74725851eaa70c19a70e59.
Run: https://github.com/T3two/design-site-7426demo/actions/runs/46424018143
- Checkout before and after: PASS (CI logs).
- Node setup/npm install: PASS.
- Browser dependency installation: FAIL. Playwright 1.51.1 did not support ubuntu26.04-x64.
- Server, browser tests, screenshot and measurements: NOT RUN. No artifacts.
- Fix commit 905eb082f16460ae364f7d54e7b2ef1456f4e6 pins Ubuntu 24.04; ten viewport widths, all navigation routes at 390/768/1440, flagship routes at all ten, broken visible images and page errors as candidate failure gates. Fix not yet verified.
- Previous connector source checks: studio file absent on branch (404), known studio references removed, homepage route IDs present, no duplicate literal IDs found, shared Ace JS and navigation unchanged. Not equivalent to full integration tests.

## Performance protocol
Record browser version, hardware/runner, viewport, revision, cold/warm cache, network/CPU conditions, 3+ repeats where feasible. LCP <=2.5s, CLS <=0.1; INP <=200ms requires real interaction/field evidence or explicitly labeled lab proxy. 60 FPS target requires actual GPU/interaction profile. Sub-0.5s perceived navigation is an ambition, not a measured result.
Current workflow measures lab LCP/CLS, not INP, cached SPA latency or GPU FPS. Do not claim those targets.
## Screenshots and accessibility
No actual before/after screenshots yet. Axe/manual testing not yet executed. Production URL not verified after any change (no production release).
