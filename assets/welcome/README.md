# Ace — Original Team Mascot (production)

The current design site uses Ace only as a supporting element in the team signoff. Ace is no longer a homepage choice-screen or a separate tool.

**Runtime model:** `ace_pointing.glb.gz` is the team's original pointing dice-head Ace with square glasses, facial expression and red hoodie. `ace-pointing-poster.webp` is an original-asset poster for fast first paint and WebGL fallback. The original Ace mesh is loaded by `ace-3d.js` only when the signoff approaches the viewport; the renderer sleeps when out of view.

**Preserved alternatives:** `ace_seated.glb.gz`, `ace-seated-poster.webp`, `ace-joints.js`, and the original manifest remain available for shared site identity and existing animation code. The fallback renderer does not change the mascot's established identity.

**Removed:** Ace Animation Studio's page, navigation and test were deleted. Its two redundant, Studio-specific, uncompressed 2.6 MB GLB files were also removed from this reconstruction. The original files remain recoverable through Git history on the previous production commit; the small compressed original Ace GLB used by the homepage is unaffected.

There is no launch or promotion of studio functionality, no unnecessary loader, and no dedicated animation editing interface. Do not add third-party or privately supplied reference illustrations without the team's permission.
