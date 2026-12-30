# Changelog

## v17.0.0 · December 29, 2026

Match E-Team on word boundaries so a graduate team question about e-Fest no longer returns Pioneer. The new 16-case review moved from 15 to 16 passes on replay. Refreshed the local kit, PRD and evidence page. Private source commit `aeb8914bfa4ab37805d621a0a0f3dbd6d0045579`.

## v16.0.0 · December 29, 2026

Added deadline countdowns, next checks and a fuller CSV export. Added funding-term warnings and updated the n8n graph to stop on empty selections. See the real compact-model trials, including failures, in web/workflow-trial.json. The hosted shortlist remains rule-based.

Private deployment 16 at `b535859854f1e614875d9301cbcbbf5579cbba71`.

## v15.0.0 · December 28, 2026

Updated Duke key handling for pasted bearer values, quotes and token punctuation. The app rejects masked values and dashboard records before contacting Duke. The billing confirmation remains mandatory.

85 automated tests passed with synthetic credentials. These tests do not establish live Duke access. Private deployment 15 at `72dd5efbb84836486158717fce2eefc5b2e1d93b`.

## v14.0.0 · December 28, 2026

Fixed the local coach switching programs after a comparison and missing deadline questions phrased as “last day” or “too late.” Added regression tests for explicit follow-ups and unavailable options. The four comparison prompts went from 2/4 to 4/4 on replay. This is a regression result after tuning. Source snapshot of private deployment 14 at `5798c8c02bae8a5627bc345d085007db83355226`.

## v13.0.0 · December 28, 2026

Fixed written magnitudes such as $2 million in minimum award filters. Explicit timing, eligibility and preparation requests now constrain the local coach. Added a single-request Duke test, exportable drafts with supporting excerpts and checks for amounts, qualifiers and private identifiers.

[Validation report](docs/validation/README.md) includes the failed cases. Duke authentication and inference still require a private session. Source snapshot of private deployment 13 at `1d579ecd4fe1100f09c6c19878eca47b3932fa33`.

## v12.0.0 · December 28, 2026

Added model review, estimated token costs, rating-based model selection and a downloadable evaluation report. Applied minimum award filters before ranking and separated individual awards from prize pools.

76 automated tests passed. The current chat implementation passed 12 of 12 targeted regression cases, compared with 7 of 12 in [the previous release](web/baseline11.json). These are known development cases. They measure which results appeared and how follow-ups were handled. They do not establish live model quality.

Source snapshot from private deployment 12 at `819becd1fcbc6492b42ee4fc6bad3177258a0bf6`. The GitHub release number follows the deployment sequence. Component and experiment versions remain in their original documentation.
