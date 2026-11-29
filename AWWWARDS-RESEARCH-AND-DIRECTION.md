# Pair of Dice — Awwwards reference study and creative brief

**Research date:** 29 November 2026  
**Primary comparison:** 23 selected Awwwards-recognized projects, plus the 2026 HighTide technical binder and the current Pair of Dice Design baseline. Two additional primary-site references (Bruno Simon, Gil Huybrecht) were examined separately.  
**Reproducibility:** [GitHub Actions live-browser research](https://github.com/T3two/design-site-7426demo/actions/runs/46284115855), `tests/awwwards-reference-study.cjs`. The workflow launched Chromium at 1440×900, captured first-screen screenshots, selected scrolled states and mobile states, and recorded actual computed typography, colors, nav structure and image/canvas counts.

## What was actually observable

Of 25 attempted browser visits, 24 returned a document; the Aramco site failed HTTP/2 negotiation. The Bulgari site returned an access-denied page; the FS 60P and Penelope Care domains returned bot/security challenges. Several JavaScript-heavy sites initially showed an animated loader, black frame, or incomplete WebGL content. In those cases, analysis is limited to content extracted from the actual sites, the capture, and the independent Awwwards entry or site-teardown source; **a blank screenshot is not presented as a reviewed full experience**. The research script collected actual metrics as supporting evidence, not Core Web Vitals. Lighthouse and real-device performance were not tested for the reference sites.

### Comparison matrix — primary websites

| Site and category | Observed design and transferable idea | Risk / do not copy |
|---|---|---|
| [Aevion / Riotters](https://drone.riotters.com/) · industrial 3D | One central engineered object, minimal surrounding copy; precision and inspection results become the narrative. Browser showed five canvases; site exposes detailed inspection and data presentation. | WebGL scene can appear blank before assets mount; don't block the first useful frame. |
| [FS 60P / The Watch](https://thewatch.60fps.fr/) · luxury 3D | A single exact mechanical product sustained through the narrative, including components and transformations per the award teardown. | Browser security challenge prevented meaningful rendered inspection; avoid treating the 3D scroll technique as verified in this capture. |
| [Jesper Landberg](https://jesperlandberg.com/) · experimental portfolio | Project screenshots coalesce into one spatial ribbon; visible mid-page imagery showed hierarchy through continuity. | Loading-first black viewport and heavy pointer effects can overwhelm technical content. |
| [Lando Norris](https://landonorris.com/) · motorsport/editorial | Distinctive visual identity, genuine career imagery, chapter-led chronology and strong compact typography. Captured photography on a scrolled state. | Bright loading screen and media-heavy story are inappropriate for slower technical-document navigation. |
| [Scout Motors](https://www.scoutmotors.com/) · automotive | Product photography communicates character immediately; small restrained navigation preserves the object as the lead. Browser displayed landscape vehicle footage. | Do not copy lifestyle imagery or long media downloads into a robotics site. |
| [Studio Namma](https://studionamma.com/) · creative agency | A custom typographic voice and open negative space; large type acts as a compositional material, not an automatic headline size. | Highly kinetic typography risks reducing legibility. |
| [Victor Furuya](https://victorfuruya.com/) · portfolio | Tight navigation and a visual essay about memory; intentional motion identity in source. | First browser frame showed loading percentage; defer complex intros. |
| [Produx](https://www.produx.design/) · brand identity | Sparse white-on-black typography and a very confident wordmark; large negative space reads premium without decorative cards. | If applied everywhere, black backgrounds flatten the distinctness of engineering diagrams. |
| [Noomo Storytelling](https://storytelling.noomoagency.com/) · experimental WebGL | The site makes storytelling itself the interaction; a narrow content premise makes the experimental effects appropriate. | Main screenshot stalled in a near-blank WebGL loading state; do not make the archive dependent on a scene. |
| [CoMinVi](https://www.cominvi.com.mx/) · industrial | Real industrial subject matter and clear sectors, with spare type and intentional imagery. | Browser was loading for much of the sampling window; improve immediate content access. |
| [Moto Finance](https://www.moto-card.com/) · premium product | Hardware-product staging and understated interface with 3D card treatments. | Dark-on-dark treatment can make critical product affordances obscure. |
| [Sobha Privy](https://sobha-privy-collection.com/) · spatial architecture | Monumental product material photography, limited type, carefully balanced light/dark. | Excessively atmospheric environments are weak for precise part annotation. |
| [United Carriers](https://unitedcarriers.com/) · corporate logistics | Geographic network visualizations and nuanced spatial composition connect services to real-world context. | Heavy maps and large image inventories can burden a documentation experience. |
| [illoca / Tracing Paper](https://illoca.unseen.co/) · architectural software | The sketch/technical drawing is the visual language; product UI is the story instead of a generic visual metaphor. | Browser loading and mobile capture limits; retain complete low-motion fallback. |
| [Aspen Search](https://www.aspensearch.com/) · technology enterprise | High-contrast Swiss-inspired grid, confident brand scale, disciplined color blocks, technical credibility. | Very large identity type must yield to legible paragraph measures. |
| [Cerebrium](https://cerebrium.ai/) · technology infrastructure | Messaging + product UI in one frame; technical systems and real interface screenshots contribute evidence. | Decorative color effects should not replace engineering diagrams. |
| [Indigo Laboratory](https://indigo-laboratory.it/) · editorial/product | Strong typographic texture, warm backdrop, curated high-quality images and image rhythm. | Display treatment too expressive to use on dense CAD pages. |
| [Hubtown](https://hubtown.co.in/) · cinematic corporate | Spatial storytelling and an editorial project narrative; source reveals section themes and architecture. | Browser showed dark initialization before content; avoid gating navigation on a cinematic scene. |
| [Charmer Studio](https://charmerstudio.com/) · creative portfolio | Minimal typography, deliberate portfolio order and a list/grid toggle make projects the substance. | Alternate views have no benefit without a real user task. |
| [Aramco / Shoot for the Future](https://sponsorships.aramco.com/) · branded storytelling | Third-party research shows a sports/social-impact narrative. | Browser failed with HTTP/2 protocol error; visual behavior **not verified**. |
| [Longbow](https://db-longbow.webflow.io/) · automotive | Low-chroma photography, generous margins and precise monochrome metadata center the product. | Initial browser frame lacked the product, so avoid relying on a long cinematic entrance. |
| [Penelope Care](https://penelope-care.com/) · editorial commerce | Editorial product storytelling with a clear product hierarchy in external published materials. | Security challenge prevented interactive inspection. |
| [Bulgari Eclettica](https://eclettica.bulgari.com/) · immersive luxury | Deliberate invitation into a chaptered high-detail product story, based on public description. | Access denied in browser; not a first-hand motion study. |

**Additional primary references:** [Bruno Simon](https://bruno-simon.com/) uses an actual controllable 3D world to organize a portfolio; exceptionally consistent but too task-heavy for a binder. [Gil Huybrecht](https://gilhuybrecht.com/) presents project work as an integrated, typographically controlled image field. Both provide useful evidence of deliberate interaction tied to a distinct purpose.

**Non-award engineering benchmark:** [HighTide 2026 binder](https://2026.team4414.com/) has the best task structure in this set for our use: immediate real robot visual, subsystem captions, a plain mechanical contents index, direct isolated-system controls, and prototype iteration images. The measured first-screen body uses a warm paper treatment and the actual robot; the contents list is calm and useful.

### Recurring principles

1. **One primary object or premise per screen.** A featured machine can carry the visual weight better than two mascots competing behind a floating card.
2. **Evidence is the strongest aesthetic material.** Real photos, accurate CAD, observed design iteration, and genuine figures beat art-directed but contentless interface flourishes.
3. **Space is editorial, not empty.** Margins, captions and baseline relationships guide the eye. Empty columns need a narrative reason.
4. **The grid can change without becoming random.** Different chapter layouts should be bound to one typographic grid and repeating material system.
5. **Motion should explain a change.** Subsystem camera transitions, material focus and document chapter cues are more appropriate than ubiquitous entrance animations.
6. **Loaders are a quality liability.** Several recognized sites displayed almost blank or security-protected first screens in the browser. For Pair of Dice, usable document content and poster images must always paint before WebGL.
7. **Choose strict technical hierarchy over decorative UI.** Large typography is useful when it introduces a design story, not when it repeats a page title or dominates all sections.

## Baseline diagnosis (current Design 3.0)

The captured baseline is visibly different from the engineering comparators and the stronger editorial winners:

- The homepage introduces **two oversized Ace figures** and a centered floating box rather than the team's most distinctive artifact: its engineered robot. It reads as a gateway template, not a product-led identity.
- The hero relies on enormous text and a two-choice button grid. It explains the archive rather than demonstrating it.
- The two robots appear in nearly identical framed project cards below the fold; their different mechanical character is lost.
- The site uses an 86 KB legacy stylesheet, a 38 KB design override, and a separate 29 KB presentation script. Several similar typographic treatments compete across the shell, article, cards, teaching widgets, and robot theater.
- The 2025 poster is pale and low-resolution compared with the darker 2026 render. Its contrast should be improved using **actual original CAD**, not invented geometry.
- The robot theater/workbench already offers genuine useful mechanics—subsystem isolation, inspect/measure/section and verified binder descriptions. Preserve it.
- The dedicated Ace Animation Studio was unrelated to a reader's engineering task and created additional dependencies; its page, link, publishing reference and test are removed in the reconstruction branch.
- Older poorly documented robot pages are excluded from the public catalog; the team's existing offseason archive is retained without embellishment.
- Current real-user LCP, INP, CLS and 60fps on mid-range mobile are **not established** by existing test reports.

## Three directions evaluated

| Concept | Brand | Engineering evidence | Readability | Performance | Key failure |
|---|---:|---:|---:|---:|---|
| **A. Motorsport test lab** — charcoal, timing/telemetry, vigorous crop, racing cadence | 8/10 | 8/10 | 7/10 | 8/10 | Risks reading as an automotive template; hard racing metaphors distract from FRC CAD |
| **B. Industrial monograph** — warm neutral paper, ink, restrained team red, asymmetrical technical-grid composition | **10/10** | **10/10** | **9/10** | **9/10** | Requires original high-quality imagery and precise type layout |
| **C. Cinematic engineering museum** — black spatial gallery, persistent WebGL, scene-to-scene camera moves | 8/10 | 8/10 | 6/10 | 5/10 | Slow first paint and scene controls can obscure the actual binder |

**Selected: B — Industrial Monograph.**

### Creative rules

- **Hero:** one accurate 2026 robot product visual, with the team wordmark, years and mission framed like an exhibition record. No centered marketing card or forced loading sequence.
- **Project narrative:** staggered asymmetry for the 2026 and 2025 machines. Each chapter starts with its own CAD image, 1-2 earned engineering specifications, then a direct link to the full workbench.
- **Typography:** compact uppercase utilitarian metadata, full-sized legible editorial display, stable paragraph line lengths; deliberate multi-column baseline rhythm.
- **Color:** off-white `#f1f0ec`, near-black `#181a1b`, technical grey `#777774`, Pair of Dice crimson `#ad2635`. No random gradients, floating glass cards, black neon or decorative badges.
- **Motion:** one scroll-direction reveal grammar, restrained image shifts, no global smooth-scrolling override, reduced-motion parity. Page changes should not require cinema.
- **Technical binder:** retain accurate CAD pipeline and workbench; elevate persistent model/section context and annotated metadata. The 2025 and 2026 chapters require distinct composition.
- **Ace:** one selective signoff or identity moment using the team's existing GLB, not a dedicated studio or competing hero.

## Reference capture limitations and validity

These site observations describe the **captured state**, not an exhaustive manual interaction audit of every responsive breakpoint or scroll transition. The Chromium research ran in CI, not an interactive user session; scroll and mobile were sampled selectively. The browser images and DOM fingerprints are available as the **awwwards-reference-study** workflow artifact. A site that only loaded a spinner or security interstitial is documented as such.

Do not reuse external imagery, CSS or 3D models from these references in Pair of Dice. The goal is design principles applied to original CAD and team content.
