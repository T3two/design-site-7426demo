# Pair of Dice Reconstruction — Release Review

**Project:** Pair of Dice Robotics Team 7426, engineering archive  
**Review build:** `rebuild/awwwards-editorial-20261129`  
**Date:** November 29, 2026  
**Creative direction:** Industrial Monograph  
**Publishing control:** Merge to `main` only after the browser, accessibility, original-CAD, and deployment gates are green.

## 1. Research and criticism

The companion [research and direction report](AWWWARDS-RESEARCH-AND-DIRECTION.md) documents a Chromium study attempting 23 Awwwards-caliber/recognized sites plus the 2026 HighTide technical binder and Pair of Dice's own previous production site. Twenty-four of 25 site requests returned a document. Loader-only states, bot challenges and inaccessible websites were explicitly recorded rather than invented into first-person impressions. The report compares design principles, anti-patterns, technical tradeoffs, and three directions. A responsive photo contact-sheet artifact was retained in the successful [reference workflow](https://github.com/T3two/design-site-7426demo/actions/runs/46284115855).

The prior landing page asked visitors to choose between two Ace gateway scenes, floating dark CTA cards, and a second pair of robot cards. That presented the mascot and UI ahead of actual engineering. Our reconstruction removes that composition, promotes the team's actual 2026 CAD assembly to the hero, uses a genuine Team 7426 robot photograph for the 2025 project chapter, and preserves Ace as an original team identity signoff.

The **selected Industrial Monograph** balances the specificity of original FRC CAD, team crimson and a dice identity with a legible off-white, industrial typography grid. The alternative motorsport direction risked visual cliché; a persistent WebGL museum risked delaying first paint, reducing mobile performance and drawing attention away from the technical binder.

## 2. Implemented work

- **Reconstructed semantic homepage:** custom asymmetrical wordmark/robot composition, genuine team photographs, binder-verified component specs, separate 2025/2026 editorial sections and an official FIRST award record band.
- **Technical binder:** preserved actual original 2025 and 2026 GLB geometry and the live inspector; emphasized the full robot before technical copy, improved responsive chapter hierarchy, retained mechanism focus, exploded views, measurements, source-specific notes, engineering revision comparisons and documented interactive lessons.
- **No fake achievement statistics:** the 2026 regional wins and Engineering Inspiration are verified by the [official FIRST event record](https://frc-events.firstinspires.org/2026/team/7426). The original technical binder remains the source for mechanism dimensions, design decisions and prototype status.
- **Source images:** the robot hero is optimized directly from existing team CAD art; the 2025 photo originates on the team's own website; the 2025 CAD preview is captured from the original GLB. See [asset provenance](assets/robots/README.md).
- **Selective original Ace:** preserved original pointing/seated mascot assets and deferred only the original pointing GLB scene until the team signoff is near the viewport. No redesign or invented morphology.
- **Ace Animation Studio removed:** no route, no navigation, no studio page, no exclusive large GLB assets, no studio-only tests. Shared original compressed Ace remains functional.
- **Composed interaction:** one controlled hero reveal, editorials with restrained project hover, a reading progress indicator, the existing accurate subsystem camera interpolation, original scoring demos, and complete reduced-motion support.
- **CSS and app architecture:** a 23.9 KB critical `site-core.css` split from the original legacy styles, nonblocking `engineering.css` for homepage/direct blocking for CAD pages, a consolidated `reconstruction.css` design system (no extra Design 3.0 CSS override), and the original router moved from large inline HTML into deferred `site-app.js`. The standalone builder preserves its original CSS dependency.
- **Responsive image delivery:** 2026 robot render is served in 800/1600/2048px WebP variants (66/168/219 KB instead of the 1.55 MB original PNG). The real 2025 photograph uses 760/1400px responsive variants (126/403 KB). Critical hero poster is prioritized; nonessential images and WebGL are lazy.

The original site and assets are recoverable from the main branch and repository history if a rollback is ever necessary.

## 3. Evidence: browser screenshots

- [Production-before vs reconstruction-after](https://github.com/T3two/design-site-7426demo/actions/runs/46287719020) — actual Chromium visits at 1440×900, 390×844 and 320×700, not mockups.
- [Reconstruction desktop/tablet/mobile visual proof](https://github.com/T3two/design-site-7426demo/actions/runs/46288246999) — includes robot chapters, the source photograph, official FIRST results, the teaching exercise, and tests across six screen widths.
- [Reference site screenshots](https://github.com/T3two/design-site-7426demo/actions/runs/46284115855) — sampled first-fold, some scrolled and mobile views; excludes claims of full review when interstitials blocked the experience.

The comparison revealed an improved robot-to-text hierarchy; the mobile review caught and corrected offscreen oversized headings, an unnecessary blank first-screen delay, a phone logo loss and a low-resolution 2025 robot photo. The screenshots were actually reopened and visually inspected during refinement. Intermediate screenshots, not just source compilation, drove revisions.

## 4. Actual performance evidence

From the [recorded Chromium performance workflow](https://github.com/T3two/design-site-7426demo/actions/runs/46288139144), measured on local GitHub Actions Chromium, **not representative p75 field Core Web Vitals**:

| Environment | FCP | LCP | CLS | SPA navigation-to-readable |
|---|---:|---:|---:|---:|
| Desktop 1440×900, unthrottled | 192 ms | 232 ms | 0.012 | 171 ms |
| Mobile 390×844, unthrottled | 68 ms | 144 ms | 0.000 | 114 ms |
| Mobile 390×844, synthetic 4× CPU and ~1.6 Mbps/120ms latency | 1,720 ms | 2,644 ms | 0.014 | 473 ms |

The synthetic mobile LCP narrowly **misses** the 2.5-second target by 144 ms. The first useful frame on a fast local runner is considerably quicker than the <0.5s perceived goal. **INP p75 and real-device GPU 60 FPS were not measured**; do not claim those targets are achieved. A prior throttled run before the real-CAD WebP conversion measured ~11.5 s LCP, improved to ~2.6 s in the later reproducible lab. Test variations and unrepresentative local serving must be considered when interpreting that comparison.

## 5. Functional verification

| Gate | Evidence |
|---|---|
| Every public archive route | 15 navigational routes opened with no broken content |
| Direct links and page refresh | RICOCHET and DEADPOOL route reloads passed |
| Desktop, tablet and phones | 1440, 1920, 1024, 834, 390, 360 and 320px layouts showed zero horizontal document overflow, including the technical binder |
| Archive search | Search query, results, keyboard Escape dismissal passed |
| Interactive teaching | Evidence feedback and chapter navigation passed |
| Source provenance | Official result link, genuine 2025 photo and correctly selected 760px responsive image tested |
| Studio retirement | Studio URL and large Studio-only assets returned 404 while the original shared Ace compressed mesh returned 200 |
| Accessibility | axe-core WCAG 2.2 AA automated scans found zero reported violations on home, RICOCHET, DEADPOOL, Design Teaching and the search dialog |
| Original CAD/workbench | Existing tests exercise source GLB, model inspection, subsystem isolation, measurement, section history, original Ace and illustrative scoring sequences |

**Browser QA:** [visual/automated accessibility](https://github.com/T3two/design-site-7426demo/actions/runs/46288246999). Dedicated mechanical tests must also pass at the merge head; a green visual test does not prove physics fidelity.

## 6. Internal design-jury score (pre-release assessment)

This is a subjective internal evaluation, **not an Awwwards judgment**. Scores are constrained by actual screenshots and the tests above and are not claims of external certification.

| Dimension | Score | Specific reason for deduction |
|---|---:|---|
| Art direction and visual design | **18 / 20** | Product-led identity and original team imagery, but 2025 technical CAD source still has limited material fidelity |
| Typography and composition | **14 / 15** | Stable editorial rhythm at seven tested widths; custom lettering rather than paired public fonts could add distinction |
| Originality and brand identity | **14 / 15** | Recognizably 7426 through source robots, die mark, metadata and restrained Ace; industrial monograph is a known design language |
| Usability and accessibility | **14 / 15** | All automated gates passed; no independent manual screen-reader study |
| Motion and interactions | **8.5 / 10** | Motion accompanies selection and geometry; live browser animation controls tested, but no instrumented frame pacing on physical phones |
| Engineering visualization | **8.5 / 10** | Genuine CAD, focus/isolate/explode/measure and illustrative scoring; insufficient original photogrammetric/material data to claim a production digital twin |
| Performance | **8.5 / 10** | Strong local results and ~2.6s synthetic slow-mobile LCP; no field p75 INP or full real-device study |
| Content accuracy | **5 / 5** | Team-source technical binder and verified FIRST results, no invented prototype or performance claims |
| **Total** | **90.5 / 100** | Every category reaches at least 85% of its weight |

The score reflects the *tested reconstruction as an engineering monograph*, not whether a jury would nominate it for an award. Limitations above remain, particularly real-device performance and the fidelity of the available source robot materials.

## 7. Production and remaining work

**Production release status:** The reconstruction is isolated in `rebuild/awwwards-editorial-20261129` until all final CI checks pass. Do not merge solely because the score clears the internal threshold. The site is deployed through GitHub Pages by `.github/workflows/deploy-site.yml`, which must include `site-core.css`, `engineering.css`, `reconstruction.css`, `site-app.js`, original robot images and mascot files while excluding the deleted Studio page.

**Not implemented or verifiable without additional access:** real-user field LCP/INP/CLS distribution, instrumented iOS/Android 60 FPS, high-accuracy original Onshape mechanical material library, verified experimental scoring data, or browser inspection of every protected Awwwards reference. The original page at `pairofdice.vegas` is a separate live site and was used as a team identity reference; this repository controls the engineering design archive, not that marketing domain.

The original model geometry has not been replaced with AI approximations. The official photographs should remain subject to the team's ownership and media-consent requirements.
