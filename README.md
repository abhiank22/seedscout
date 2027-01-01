# SeedScout

Find student funding that fits a team’s school, stage and size. Check who receives the award, confirm deadlines with the provider and save a shortlist.

[Live demo](https://abhilashankola.com/seedscout/) · [Project documentation](https://abhilashankola.com/projects/seedscout/) · [Product requirements](web/SeedScout-PRD.md) · [Test results](web/replay.json) · [Changelog](CHANGELOG.md)

**JavaScript** runs the app. [**Python**](evaluation/audit.py) checks funding matches and eligibility warnings. [**R**](evaluation/report.R) compares results by question type. [View the offline evaluation](evaluation/REPORT.md).

## Try SeedScout

[Open the Pioneer grant](https://abhilashankola.com/seedscout/#pioneer) and check who receives the award. Compare the team requirements with the founder profile, then try the following in Ask Scout.

Ask **Find grants of at least $5,000 for a solo Duke graduate founder**. A prize pool or an advertised ceiling cannot satisfy the minimum. Review the prerequisites on the result, then try adding a second student.

## How it works

JavaScript checks [eligibility](web/match.js) and handles [chat questions](web/scout-chat.js) in the browser. Node.js runs the tests and build. The [n8n workflow](web/SeedScout-n8n-workflow.json) is a separate experiment. The public demo uses rules to decide which programs fit.

```mermaid
flowchart TD
    A[Founder profile and question] --> B[Program rules and amount filter]
    C[15 program records] --> B
    B --> D[Ranked matches with conditions]
    D --> E[Saved plan in browser]
    D --> F[Private deployment only: Duke draft with evidence checks]
    G[Approved provider pages] --> H[Separate live excerpts]
    D --> H
```

By default, chat uses browser-side retrieval. The server checks approved pages by source ID. In the private deployment, an optional Duke session sends the selected question and matching records for a draft. A source ID and exact excerpt establish traceability. A reviewer still needs to evaluate the claim.

## Evidence

Match E-Team on word boundaries so a graduate team question about e-Fest no longer returns Pioneer. The new 16-case review moved from 15 to 16 passes on replay. See the [routing evaluation](web/validation-2026-12-29.json) for both runs. These are developer examples.

Added deadline countdowns, next checks and a fuller CSV export. Added funding-term warnings and updated the n8n graph to stop on empty selections. See the real compact-model trials, including failures, in web/workflow-trial.json. The hosted shortlist remains rule-based.

[December 28 validation report](docs/validation/README.md) covers new prompts, local Qwen3 trials, errors and limitations.

91 automated tests passed. The current chat implementation passed 12 of 12 targeted regression cases, compared with 7 of 12 in [deployment 11](web/baseline11.json). These are known development cases. They measure which results appeared and how follow-ups were handled. They do not establish live model quality.

## Run locally

Use Node.js 24 from the repository root.

```sh
npm test
npm run build
node scripts/validate-artifact.mjs
npm run dev
```

The offline checks and build require no packages or credentials. The local preview is for browsing and local chat. Authenticated Duke requests require the private hosted environment, its session secret and a permitted user key without a billing fund. No live inference is part of CI. The local kit under web/ is a separate downloadable edition. See the [n8n workflow](web/SeedScout-n8n-workflow.json) and [earlier evaluation evidence](web/SeedScout-eval-evidence.json) for the local agent experiment.

## Release history

The public demo linked above is a separate edition. This repository tracks the source for private deployment 17. The hosted app and GitHub have separate histories. The hosting identifier in this copy is a local placeholder. See [development notes](docs/development.md) and [release process](docs/releases.md).
