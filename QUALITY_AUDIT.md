# Evidence-based release gate
All 11 categories presently UNSCORED / unverified as complete categories. Source checks alone do not justify scores.
| Category | Max | Minimum 90% | Required evidence | Score |
|---|---:|---:|---|---|
| Art direction and craft | 15 | 13.5 | Rendered reference comparisons, critique passes | Unverified |
| Typography and composition | 10 | 9 | All viewport screenshots; hierarchy and alignment | Unverified |
| Originality and brand | 10 | 9 | Three alternatives, brand-specific visual evidence | Unverified |
| Engineering visualization | 10 | 9 | Actual CAD interaction, subsystem isolation | Unverified |
| Mechanical accuracy | 10 | 9 | Binder/Onshape/footage traceability | Unverified |
| UX | 10 | 9 | Task completion, navigation and controls | Unverified |
| Motion and interactions | 10 | 9 | Timing, purpose, input, reduced motion | Unverified |
| Performance | 10 | 9 | Cold/warm LCP, CLS, interaction and rendering measurements | Unverified |
| Responsive | 5 | 4.5 | Ten requested widths, touch and overflow | Unverified |
| Accessibility | 5 | 4.5 | Axe, contrast, keyboard, labels | Unverified |
| Code quality and reliability | 5 | 4.5 | Static analysis, CI, error logs, dependencies | Unverified |
Total target >=95/100; every category >=90%; all blockers resolved. No total currently.

## Adversarial review prompts — preliminary source-only concerns, not completed reviews
Creative director: does giant type plus a CAD rectangle look like a generic portfolio? Require real rendered comparisons.
UX: can users reach every subsystem and return without losing position? Test direct links, back, search, and mobile.
Frontend: overlapping legacy CSS and monolithic inline routing; inspect cascade, isolate changes, remove dead code only after dependency review.
Technical artist: existing preview images have low-contrast lighting; assess actual material and camera alternatives on same CAD.
Mechanical engineer: existing Markdown cites binders but original PDFs/footage not yet crosschecked this session. Do not claim accurate simulation.
Performance engineer: removed eager mascot module but benefit not measured; check CDN, cold/warm cache and GPU.
Accessibility specialist: test mobile menu, focus order, contrast, reduced motion and 3D alternatives.
Skeptical client: full site not yet rendered after changes; no proof of premium composition or 95 score.

Release requires distinct reviewer findings and severity, correction, and retest records. No simulated praise or false claims of external reviewers.
