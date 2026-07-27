# Session Record: Bootstrap static speech reader

- Time: 2026-07-27T13:22:12+0800 CST
- Window: unknown start to 2026-07-27T13:22:12+0800 CST
- Previous Record: none
- Commit: pending in containing changeset
- Branch: main
- Task: Create the initial `famous-speech.github.io` site for the `famous-speech` GitHub organization.
- Source Sessions:
  - Harness: Codex
  - Evidence: current conversation, local worktree, GitHub CLI checks
  - Checked: `/Users/haha/aicode/famous_speech`, `/Users/haha/aicode/useful/multi_language`
  - Used: current user requirements and DuoRead project structure as local reference
  - Unavailable: prior same-project records because this is a new project

## Outcome

Created a dependency-free static bilingual reading site with:

- reader UI for Chinese, English, bilingual, and interleaved modes
- first-batch entries for Warren Buffett's 1998 University of Florida talk and Charlie Munger's 1995 Harvard original talk
- source links and rights-review placeholders instead of unlicensed full transcript text
- project-local hero image generated with the built-in ImageGen tool
- content validation script and `npm test`
- project `README.md`, `AGENTS.md`, and initial project memory

Verified:

- `npm test` passes and validates 2 speeches
- local HTTP server loads `/`, `src/app.js`, and `assets/images/lecture-hall-podium.png`
- Chrome desktop and mobile checks showed no console errors and no horizontal overflow

## Engineering Context

The local project that publishes `https://duoread.github.io/` is `/Users/haha/aicode/useful/multi_language`. It uses a heavier Vinext/React pipeline and paragraph-aligned bilingual content. This new project intentionally starts lighter because the first corpus is small and GitHub Pages can serve it directly from the default branch.

The user confirmed:

- GitHub organization: `famous-speech`
- repository name: `famous-speech.github.io`
- Munger version: 1995 Harvard original version

Copyright and licensing remain the main content boundary. Do not publish complete scraped transcript mirrors until the user confirms rights or a source license clearly allows redistribution.

## Open Questions And Risks

- Full English transcript text still needs a rights decision before it can be committed and translated for public publication.
- GitHub Pages remote setup still needs repository creation, push, and Pages enablement.
