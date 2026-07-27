# Session Record: Simplify reader and record authorization

- Time: 2026-07-27T13:34:47+0800 CST
- Window: 2026-07-27T13:22:12+0800 CST to 2026-07-27T13:34:47+0800 CST
- Previous Record: `.agent/records/2026-07-27T132212+0800-bootstrap-static-reader.md`
- Commit: pending in containing changeset
- Branch: main
- Task: Remove images and interleaved mode, simplify the page, and reflect that the user has obtained authorization.
- Source Sessions:
  - Harness: Codex
  - Evidence: current conversation and local git state
  - Checked: project files, local browser state, `npm test`
  - Used: user update that images and interleaved mode are not wanted, and authorization is obtained
  - Unavailable: authorized transcript files were not provided in this turn

## Outcome

Simplified the site:

- removed the generated podium image, favicon SVG, and visible brand mark
- removed interleaved reading mode
- left only `对照`, `中文`, and `English`
- updated status labels and content notes from rights review to authorized text ingestion
- updated README, AGENTS.md, and project memory for the authorization decision

Verified:

- `npm test` passes and validates 2 speeches
- browser checks showed 0 image elements, no interleaved button, no console errors, and no horizontal overflow on desktop and mobile

## Engineering Context

The first batch is now authorized for publication according to the user. The repo still needs the exact authorized English text version before full transcript ingestion, Chinese translation, and paragraph alignment. Avoid mixing multiple web transcript variants without a version decision.

## Open Questions And Risks

- Need the authorized English transcript source files or a confirmed canonical online source/version for each speech before replacing placeholders with full bilingual text.
