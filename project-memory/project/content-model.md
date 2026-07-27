# Content Model

## Goal

Represent each speech as an auditable bilingual reading unit: English original, Chinese translation, stable paragraph IDs, source metadata, and publication-rights status.

## Current Shape

The first version stores speech metadata in `src/speeches.js` and full bilingual paragraphs in `content/speeches/<speech-id>/bilingual.json`.

Each speech has:

- `id`
- `speaker` and `speaker_zh`
- `title` and `title_zh`
- `date`
- `location` and `location_zh`
- `status`
- `summary` and `summary_zh`
- `sources`
- `content_path`
- fallback `paragraphs`

Each paragraph has the same stable `id` with both `en` and `zh`.

## Rights Boundary

The user has confirmed redistribution authorization for the first batch. Use the authorized English version as the source text for ingestion and record source/version notes. Chinese translation should be generated from that confirmed English source.
