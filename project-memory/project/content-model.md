# Content Model

## Goal

Represent each speech as an auditable bilingual reading unit: English original, Chinese translation, stable paragraph IDs, source metadata, and publication-rights status.

## Current Shape

The first version stores speech data in `src/speeches.js` to avoid build complexity while the corpus is small.

Each speech has:

- `id`
- `speaker` and `speaker_zh`
- `title` and `title_zh`
- `date`
- `location` and `location_zh`
- `status`
- `summary` and `summary_zh`
- `sources`
- `paragraphs`

Each paragraph has the same stable `id` with both `en` and `zh`.

## Rights Boundary

Do not commit complete scraped transcripts from third-party pages unless the user confirms publication rights or the source license clearly allows redistribution. Chinese translation should be generated from the confirmed English source.
