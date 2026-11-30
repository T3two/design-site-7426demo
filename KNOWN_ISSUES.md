# Open issues and release blockers
| ID | Severity | Issue | Resolution / evidence |
|---|---|---|---|
| QA-001 | Blocker | First CI browser install failed on unsupported Ubuntu 26.04 | Pin 24.04 (commit 905eb08); await actual run result, not assumed fixed |
| VIS-001 | Blocker | No rendered before/after inspected | Capture and inspect actual artifacts; compare with visual references |
| RES-001 | Blocker | 30-site complete visual research not completed; official directory timeouts | Keep per-site access statuses; retry live browser |
| ENG-001 | Blocker | Original binder/Onshape/footage not independently crosschecked for existing demonstrations | Establish provenance and accuracy, label unknowns |
| PERF-001 | Blocker | No performance baseline or measured candidate results | Collect repeatable cold/warm measurements, interaction and GPU metrics |
| A11Y-001 | Blocker | No completed accessibility audit | Run automated plus manual checks |
| UI-001 | High | Legacy stylesheet overlaps with new homepage design | Inspect computed styles at ten widths; consolidate safely |
| UI-002 | High | CAD preview contrast and composition potentially weak | Compare actual render alternatives preserving geometry |
| REL-001 | Blocker | Production deployment not verified | Keep main unchanged until quality gate passes |
| STUDIO-001 | Verification pending | Known studio page and links removed from branch | Direct route 404 and full reference scan in browser QA |

No critical issue is waived. Record discovered defects, attempted solutions and retest outcomes rather than deleting records.
