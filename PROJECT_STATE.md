# Pair of Dice reconstruction — project state
Updated 2026-12-02. Release status: BLOCKED / draft PR #8.
Base: main at 6a8617376cfeabf3ecc6b614fb08fa5fe41d33a2.
Working branch: reconstruction/industrial-editorial.
https://github.com/T3two/design-site-7426demo/pull/8

## Resume here
1. Review the PR browser QA artifact for the illustrated chapters, including the 390px shooter chapter. Run 15 passed on the preceding revision. Compare the sticky chapter indicator after jumping to a heading. Continue the reference ledger before choosing the overall direction.
2. Complete 30-site visual research ledger; direct text retrieval is not visual examination.
3. Compare three rendered alternatives for homepage and each robot page; record critiques before changing them.
4. Reconcile actual binder PDFs, CAD and footage with current Markdown and robot-explorer.js. Do not add unsupported mechanisms or claims.
5. Run release gates in QUALITY_AUDIT.md, including three substantive render-refine passes for each flagship page.

## Confirmed branch changes
- Standalone Ace Animation Studio HTML, entry link and exclusive styles removed; shared rig and art retained. Production main unchanged.
- Robot-first homepage implemented with scoped design-v4-home.css, existing CAD and static Ace poster; redundant copy removed. Mobile uses the existing 2026 poster. The PR workflow includes before and after screenshots.
- Existing navigation IDs and 2025/2026 documentation unchanged. T-shirt cannon route preserved. No historical robots restored.
- QA run #1 failed during Playwright OS dependency install; fixed configuration and expanded coverage. Run 13 subsequently passed. See TEST_RESULTS.md.
- No evidence of 95/100; release not authorized by quality gate.

## Continuity files
DESIGN_SYSTEM.md, RESEARCH.md, IMPLEMENTATION_PLAN.md, QUALITY_AUDIT.md, TEST_RESULTS.md, KNOWN_ISSUES.md.
Update these after every meaningful session. Do not erase failures or substitute estimates for results.
