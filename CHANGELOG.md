# Changelog

## v13.0.0 · December 28, 2026

Fixed written magnitudes such as $2 million in minimum award filters. Explicit timing, eligibility and preparation requests now constrain the local coach. Added a single-request Duke test, exportable drafts with supporting excerpts and checks for amounts, qualifiers and private identifiers.

[Validation report](docs/validation/README.md) includes the failed cases. Duke authentication and inference still require a private session. Source snapshot of private deployment 13 at `1d579ecd4fe1100f09c6c19878eca47b3932fa33`.

## v12.0.0 · December 28, 2026

Added model review, estimated token costs, rating-based model selection and a downloadable evaluation report. Applied minimum award filters before ranking and separated individual awards from prize pools.

76 automated tests passed. The current chat implementation passed 12 of 12 targeted regression cases, compared with 7 of 12 in [the previous release](web/baseline11.json). These are known development cases. They measure which results appeared and how follow-ups were handled. They do not establish live model quality.

Source snapshot from private deployment 12 at `819becd1fcbc6492b42ee4fc6bad3177258a0bf6`. The GitHub release number follows the deployment sequence. Component and experiment versions remain in their original documentation.
