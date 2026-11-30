# Design system — provisional, not approved
## Brand
Team 7426, Pair of Dice Robotics, Southeast Career Technical Academy. Competition machines and student engineering are the primary subjects; Ace is a supporting character, not a separate product.

## Alternatives to prototype and compare
| Direction | Strength | Risk | Evidence required |
|---|---|---|---|
| Industrial editorial (current provisional branch) | Clear type, archival depth, authentic CAD | Could feel like a generic portfolio or lack energy | Desktop/mobile screenshot comparisons, type tests |
| Motorsport engineering | Distinctive pace and competition identity | Overbearing graphics and reduced legibility | Motion and readable binder prototype |
| Engineering museum | Interactive system-level narratives | GPU cost and inaccessible control patterns | Actual subsystem interaction, low-power fallback |

No alternative has been visually validated. Select only after rendered comparison. Avoid copying award sites.

## Current implementation
Paper #faf9f6, ink #202124, team red #a32632, rule #d3d1cb. Barlow Condensed display and Barlow text (existing typefaces). Homepage gutter clamp(20px,5vw,84px). Asymmetrical hero, flat ruled navigation, real CAD, no decorative cards. Mobile stacks image before text. Current styling is scoped to homepage; legacy CSS remains.
Motion: transform-only hover transitions, reduced-motion fallback. No global scroll hijack, blocking intro, mandatory audio, or custom cursor.
Typography alternatives to test: existing Barlow pairing; restrained grotesk with mono technical annotations; less-condensed display with neutral sans. Evaluate width, legibility, licensing and font bytes.
Images: authentic CAD only; preserve geometry and labels. Test high-res render vs real poster vs opt-in viewer. Do not invent CAD or render quality claims.
Binder: evaluate chapter-based narrative, split workbench, and hybrid editorial + on-demand viewer. Maintain accessible semantic HTML, deep links and documented units. Mark illustrative animations explicitly.
