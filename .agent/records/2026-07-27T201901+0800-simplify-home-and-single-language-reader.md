# Session Record: Simplify home and single-language reader

- Time: 2026-07-27T20:19:01+0800 CST
- Window: 2026-07-27T16:11:38+0800 CST to 2026-07-27T20:19:01+0800 CST
- Previous Record: `.agent/records/2026-07-27T161138+0800-add-munger-1986-harvard-school-speech.md`
- Commit: pending in containing changeset
- Branch: main
- Task: Remove published labels, summaries, bilingual comparison mode, and persistent sidebar; make the home page a list and speech pages clean single-language readers.
- Source Sessions:
  - Harness: Codex
  - Evidence: current conversation, local browser checks, `npm test`, text search
  - Checked: `src/app.js`, `src/styles.css`, `src/speeches.js`, docs, local rendered page
  - Used: user feedback on unwanted web UI content and desired home/detail structure
  - Unavailable: none

## Outcome

Changed the web UI to:

- home page: only a speech list
- detail page: title, basic metadata, and clean speech body
- no status label such as `已发布`
- no summary block
- no `对照` mode
- no persistent sidebar/list beside the article
- one fixed language-toggle button on the right, switching between Chinese and English

Also removed unused summary fields from `src/speeches.js` and bumped asset/query versions to `20260727-4`.

Verified:

- `npm test` validates 3 speeches
- local home page shows 3 list items and no article body
- local detail page shows only one language at a time
- language button switches between Chinese and English
- no `已发布`, `对照`, old summary text, `summary`, `mode-button`, `source-panel`, or `sidebar` strings remain in web code/docs
- no console errors and no horizontal overflow in browser checks

## Engineering Context

The product direction is now closer to a minimal reading archive than a bilingual study interface. Avoid reintroducing explanatory summaries or multi-mode toolbar controls unless explicitly requested.

## Open Questions And Risks

- Future source links are no longer displayed on detail pages; if attribution needs to be visible, add it carefully without interrupting the clean reading surface.
