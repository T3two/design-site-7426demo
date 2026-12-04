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

## Run 6 and binder overflow repair
[Run 46425023887](https://github.com/T3two/design-site-7426demo/actions/runs/46425023887) at 05545f5 produced 146 route records and 80 screenshots. The browser installation succeeded. All ten candidate failures involved document overflow on both robot routes at 320, 375, 390, 430 and 768 px. In a second Chromium session, the RICOCHET document extended to 589 px at 320 and 807 px at 768. The table block inherited a 570px minimum and a 950px maximum independent of available column width. The repair bounds the scrollable table to the article column. Local cloud Chromium retest on both robot routes at all ten requested widths found no page-level overflow. The tested iframe had a 15px vertical scrollbar. The existing CI checks cover direct routes separately.

## December 1 follow-up
[Run 7](https://github.com/T3two/design-site-7426demo/actions/runs/46426651370) passed browser checks and uploaded screenshots. The prior ten document-overflow failures cleared. Run 6 single-sample candidate CLS at 390px was 0.154 on home and 1.114 on RICOCHET, above the 0.1 target. At 1440px it was 0.045 and 0.821 respectively. The workflow sums observed shifts, so these are lab diagnostics rather than field Web Vitals. RICOCHET's original image is 1,548,155 bytes; the 1152px and 640px WebP encodings are 96,438 and 39,170 bytes. This measures file size, not a loading-time gain.

December 1, local cloud Chromium: exercised all 16 CAD selection buttons on the two binder routes. Each assigned a matching chapter fragment (including both robot overviews). DEADPOOL bumpers links to its chassis notes. Following RICOCHET bumpers originally caused the article router to discard the fragment. After repairing the router and deferring restoration until the viewer mounts, refreshing the resulting URL kept section-10 and brought “Bumpers and protection” into the viewport.

Run 9 passed the route and responsive checks. The accessibility step failed on Design Teaching links that relied on color alone. Run 8 identified seven instances. Added underlines to inline prose and list links; verify the candidate with the same axe suite.

Cloud Chromium iframe diagnostic, 390 × 844 RICOCHET, one load per version. The initial trace included a full-screen shift attributed to the generic page introduction. Suppressing the generic introduction on direct binder visits and reserving one reading viewport removed that source from the follow-up trace. The sum of observed shifts was 1.4050 before and 0.0129 after. Cache conditions differed between runs. Use the PR runner for a separate comparison before concluding the target is met.

Offline dependency check: ran Chromium 158.0.8127.0 at 390 × 844, reduced motion, with third-party requests aborted and the checkout served through Playwright's request handler. Both season pages rendered their headings, CAD controls and linked drivetrain chapters. DEADPOOL reached section-2 and RICOCHET reached section-3. The full 3D engine still requires its external modules. Markdown parsing and sanitization are now served with the site using Marked 15.0.7 and DOMPurify 3.5.0 with upstream licenses.

## December 2 — binder entry and layout stability

Run 13 (29a42f1) passed the existing PR checks. Cold median CLS at 1440px was .402 for DEADPOOL and .418 for RICOCHET. On the current branch, a Chromium trace showed the binder article moving twice during its first paint. The page now applies its final chapter order and layout as soon as Markdown is ready. Barlow and Barlow Condensed load from the site itself.

Local Chromium 158.0.8127.0, Linux AMD EPYC 9V74, 9 logical cores, loopback HTTP, no throttling, reduced motion. Three fresh browser contexts per route and width, each followed by a same-context revisit. Values are medians. Full observations are in qa/evidence/navigation-local.json. Run 13 used a different browser and runner.

| Width | Route | Cold LCP (ms) | Cold CLS | Revisit LCP (ms) | Revisit CLS |
|---|---|---:|---:|---:|---:|
| 390 | Home | 76 | .017 | 48 | 0 |
| 390 | DEADPOOL | 236 | <.001 | 128 | 0 |
| 390 | RICOCHET | 144 | <.001 | 124 | 0 |
| 1440 | Home | 60 | .001 | 28 | 0 |
| 1440 | DEADPOOL | 152 | .001 | 100 | 0 |
| 1440 | RICOCHET | 152 | .001 | 120 | 0 |

With external requests blocked, both binders exposed the workbench above the fold and every chapter shortcut set the correct fragment and focused its heading. Tested all 15 RICOCHET and 9 DEADPOOL headings at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560px. Neither binder overflowed horizontally. Desktop and mobile captures are in qa/evidence. This test covered entry to the CAD workbench. GPU playback and field INP remain unverified.

Axe initially flagged the horizontally scrollable Robot systems group on RICOCHET. After making the group keyboard-focusable, the desktop retest reported zero moderate, serious or critical findings on the homepage, both binders and Design Teaching. Search dialog reported zero findings.

### DEADPOOL image and desktop framing
Rendered two camera and lighting alternatives directly from models/preview/2025-fast.glb with Three.js r170, Meshopt decoding and the project's Z-up conversion. Both alternatives preserve the source scene hierarchy, positions, geometry and material assignments. The selected three-quarter view separates the wrist and the upright assembly in silhouette while showing the 7426 bumper. The opposite angle overlaps those mechanisms. See qa/evidence/deadpool-render-studies.jpg. The new 640px and 1200px WebP files serve the homepage and binder. The 3D workbench uses the smaller version before launch.

At 1440×960 the full robot now fits below its title on both binders. Verified again at 390×844; repeated the chapter, workbench link and overflow checks at all ten widths. See qa/evidence/binder-2025.jpg and binder-2026.jpg.

## Illustrated subsystem chapters

The 13 illustrated chapters use stills rendered from their corresponding optimized GLBs. DEADPOOL bumpers share the drivetrain chapter and have a separate workbench still. Chromium loaded both assemblies and isolated all 14 subsystems in a software-rendered WebGL session with the pinned Three.js version supplied locally. With external requests blocked, all chapter images decoded across the ten requested widths and the selected mechanism remained visible as a still when the 3D engine failed to load. Run 15 passed on the preceding revision.

## Chapter tracking
Run 16 passed. Its three-sample cold browser medians for DEADPOOL and RICOCHET were 208 and 224 ms LCP at 390 px and 232 and 240 ms at 1440 px. Both binders measured .0005 CLS at 390 px and .0006 at 1440 px, on the CI loopback network.
The chapter indicator previously used a 180 px cutoff while fragment navigation positioned headings about 209 px from the top. It also missed the final heading on a short final chapter. After matching the actual scroll offsets and handling the document bottom, Chromium verified the active outline link after each of 240 chapter jumps across both robots at all ten specified widths, with reduced motion and external resource requests blocked.

## Homepage mechanism selector
At all ten required widths, Chromium decoded the full assembly, intake, hopper and shooter, followed each mechanism image to the matching RICOCHET binder heading, and returned using browser history. Checked for horizontal overflow after each selection. At 320, 375, 390 and 430 px the homepage menu opened and closed successfully. Desktop inspection prompted a shorter CAD image area to keep the controls visible.
