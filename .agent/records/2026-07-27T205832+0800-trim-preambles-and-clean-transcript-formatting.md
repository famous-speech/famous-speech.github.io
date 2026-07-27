# Trim Preambles And Clean Transcript Formatting

## Context

The reader should show only speech and Q&A body text. The Buffett transcript still included source notes and a speaker introduction before Buffett began speaking. The user also asked to inspect the other two speeches for similar formatting problems.

## Changes

- Removed the first nine Buffett paragraphs containing title/source/course/introduction text, so the transcript now starts at `Buffett: (holds mike) Testing...`.
- Kept later `Moderator:` and `Question:` paragraphs because they are part of the Q&A flow.
- Merged two broken paragraphs in the 1995 Munger transcript:
  - The Nifty 50 sentence that was split and duplicated.
  - The Feuerstein/Gutfreund sentence split at `Gu-`.
- Cleaned obvious OCR/punctuation issues in all three transcripts, including broken words and misspelled proper names.
- Renumbered paragraph IDs in all edited transcript JSON files.
- Added the same cleanup rules to `scripts/import-transcripts.mjs` so future imports preserve these decisions.
- Bumped frontend cache keys to `20260727-8`.

## Verification

- `npm test`
- Custom content check:
  - 3 transcript files
  - sequential paragraph IDs
  - no empty Chinese paragraphs
  - no broken-boundary heuristic hits
  - no known OCR-pattern hits
- Local HTTP check confirmed `/` uses `20260727-8` and the Buffett JSON first paragraph starts with Buffett speaking.
