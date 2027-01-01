# SeedScout offline evaluation

[Read the results](REPORT.md) · [Inspect the saved cases](../web/validation-2026-12-29.json)

Case 5 asks whether a graduate team can apply for e-Fest. The first attempt also returned Pioneer. The local run returns e-Fest alone and explains the undergraduate requirement. A correct match can still be a poor fit for the founder.

## Reproduce the report

Run from the repository root with Node.js 24, Python 3.12 and R 4.5 (`Rscript` on your path). Only standard libraries are required. This optional analysis runs locally without accounts, API calls or additional packages.

```sh
python3 evaluation/audit.py
python3 -m unittest discover -s evaluation -v
```

The first command prints Markdown. The second compares the output with the checked-in report and tests the scoring rules. Review any differences before saving a new report. Neither command rewrites the app or the historical examples.

## How to read the numbers

The [Python evaluator](audit.py) pairs each first attempt with its saved replay using the conversation order, prompts and expectations. It passes only the prompts to a [Node adapter](replay.mjs) that calls the existing chat code with fresh state for each conversation. The last response determines the score.

- Start each case at 17:00 UTC on December 29, 2026 with the default Duke graduate, solo founder, idea-stage profile. Profile edits persist within a conversation.
- Program responses require exactly the expected IDs in any order and the required phrase in the message or visible card text. An empty award search requires the no-match wording. Both empty searches and restricted requests must disable web lookup and return a nonempty message without results.
- Compare each displayed provider link with the saved catalog. For programs the existing fit assessment flags as missing criteria or past cycle, check that chat shows the status and reason and disables saving. This tests agreement with the catalog. Current provider rules still need independent review.

The [R analysis](report.R) groups cases by the expected response type. It counts changes in both directions so a new miss cannot disappear behind an improvement elsewhere. Only case numbers, categories, IDs and scores reach R. Each conversation counts once in the main table. Additional checks count individual cards separately.

The report uses the December 29, 2026 developer questions and the application files from [`47acd0f`](https://github.com/abhiank22/seedscout/tree/47acd0f4f87a04e38ac0efbf10f5817b56745a29/web). First attempt and saved replay scores come from the original file. The local column comes from a new run of that application code. No live model, user conversations or external pages were evaluated.
