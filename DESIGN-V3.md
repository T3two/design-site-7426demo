# Pair of Dice Design 3.0 — design and quality system

## Design direction

The site remains a **student-built engineering archive**, not a simulation of an unrelated agency portfolio. It applies selected principles from industrial product storytelling and award-recognized editorial sites: large typography, restrained color, real machine imagery, deliberate motion, clear information hierarchy, and navigational precision. No 3D models or artwork from reference websites are copied.

The original Pair of Dice identity is retained: **team crimson**, warm near-white, graphite, and the existing two Ace mascot variants. The public robot archive remains curated to 2025 DEADPOOL and 2026 RICOCHET, and the T-shirt Cannon remains in the team’s offseason navigation.

## UI architecture

- **`index.html`** — the original site shell and routing logic. Homepage hero and featured robots have semantic HTML. Quick navigation and search trigger are inserted without replacing the main navigation.
- **`design-v3.css`** — non-destructive visual system layered over `styles.css`; every old 3D/CAD component retains its existing behavior.
- **`design-v3.js`** — optional enhancements: quick command search, chapter shortcuts, reading progress, design-teaching case study and documented engineering revision comparisons. The original SPA router and robot explorer remain authoritative.
- **`robot-explorer.js` / `robot-workbench-2.js`** — original CAD and subsystem interaction code is intentionally unchanged.
- **`assets/welcome/*`** — original Ace and poster assets are preserved; 3D upgrades must not silently alter the mascot design.
- **`models/preview/*`** — original CAD-derived preview images and glTF geometry, not stylized replacements.

## Content fidelity

Only publish mechanism specifications grounded in the team's uploaded technical binders. In particular, **95% shot accuracy is a 2026 design target, not a measured result**. The three early 2026 climber concepts were **not fabricated**. Browser measurements are approximate geometry estimates; scoring animations are **illustrative**, not validated match telemetry.

The 2026 engineering comparison covers documented shooter geometry, intake reliability, and climber packaging; the 2025 comparison covers elevator strategy, abandoned floor-intake work, and climber alignment. Revision panels are *written comparisons*, not fabricated historical CAD states. Each names its source-binder pages.

## Quality gates

1. Run `tests/design-v3-visual.cjs`: desktop 1440×900, mobile 390×844, reduced motion, original branding, page ordering, SPA navigation, search, keyboard and interactive lessons, no horizontal overflow, screenshots.
2. Run `tests/design-v3-accessibility.cjs`: axe-core checks for WCAG 2.2 AA on the homepage, both robot pages, Design Teaching, and the search dialog. Correct all serious issues before release.
3. Run the existing robot theater, Workbench 2.0 and CAD animation browser checks to protect all mechanical interactions and Ace behavior.
4. Review the full-page real screenshots rather than relying on unit tests alone.
5. Merge to `main` only after review; verify GitHub Pages deployment and live site state.

Core Web Vitals benchmarks for field visitors are objectives, not declared measured results: **LCP ≤ 2.5s**, **INP ≤ 200ms**, **CLS ≤ 0.1** at the 75th percentile. The welcome image poster remains prioritized to avoid gating first paint on WebGL.

## If visual quality needs a future upgrade

The current 2025 CAD poster was produced as a light, low-contrast preview. It should ultimately be replaced with an approved, team-rendered high-resolution DEADPOOL image for visual parity with the available RICOCHET artwork. The site intentionally does not invent new CAD geometry or substitute unrelated images for the real robot.

Design inspiration: Riotters/Aevion mechanical storytelling, Q Industrial industrial identity, Lusion's purposeful visual motion. Apply underlying principles, not proprietary layouts or code.
