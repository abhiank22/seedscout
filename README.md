# SeedScout

[Private interactive portfolio](https://abhilash-ankola-product-lab.lushoats4.chatgpt.site) · [Product brief](docs/product-brief.md) · [Technical interview guide](docs/interview-guide.md)

[Product case study](docs/case-study.md) · [AI evaluation plan](docs/ai-evaluation.md)

An independent funding finder for student founders, starting at Duke. It answers three questions.

- Which programs fit my current team?
- Which requirements or dates need confirmation?
- What can I prepare next?

## Run locally

Open `dist/index.html` directly or use `python3 -m http.server 8000 --directory dist` and visit http://localhost:8000. A local server gives browser storage a stable origin. Run `node --test` with Node 22 or newer for the offline checks. No third-party packages, API keys, accounts, trackers or paid services are required.

## Reproduce the search study

Open `dist/portfolio.html` to try both indexes and see all query ranks. The main finder retains its original phrase search. The case study runs on the December 24, 2026 snapshot. The current catalog doubles as the study corpus. Archive this version before changing its contents. Regression tests intentionally fail if changes affect the published reports.

- `node evaluate.js` produces [original results](docs/results.json).
- `node evaluate.js --expanded` produces [exploratory results](docs/expanded.json).
- `python3 check_scores.py` independently checks target ranks, using Node for catalog data and Python with NumPy and scikit-learn for scoring. This optional check is separate from the dependency-free application.
- `sh build-portfolio.sh ../portfolio-output` prepares a standalone portfolio with the funding finder under finder.html. Use an empty destination.
- See [protocol](docs/protocol.md), [query set](dist/queries.js) and [study template](docs/pilot.csv).

## Implementation

- `dist/catalog.js` contains the manually reviewed records, provider links and checklist prompts.
- `dist/match.js` applies transparent screening rules, evaluates date boundaries and writes calendar events.
- `dist/app.js` handles filters, details and browser storage. Only trusted, reviewed catalog text belongs in templates. Never interpolate third-party submissions or scraped HTML.
- `test/match.test.js` checks the provider allowlist, deadlines, calendar output and every supported profile combination.

Saved choices are local to the device and browser. Changing profile clears checklist answers. Users can reset local data under How it works.

## Editorial process

Before updating a record, open its official source and check award recipient, pool versus individual award, campus restrictions, dates, local cutoff, team requirements and funding conditions. Distinguish nominations from open calls. Leave dates unset when the program has no explicit schedule. Update the review date only after reviewing the complete catalog and adjust the date displayed in the footer. Re-run tests and manually check search, save, reload, profile changes, deadlines and source links.

The spring Co-Lab year is inferred from the winter notice, so the calendar excludes it. Duke day boundaries use Eastern time. VentureWell gives a cutoff of 11:59 PM Eastern. Rice specifies Central time. Unknown cutoff hours must be confirmed with the provider. Calendar downloads are all-day dates without alarms. No reminders are sent. Match labels describe initial fit. They cannot certify eligibility, funding, or permission to work.

## Pilot hypothesis

Student founders will choose a next step faster when a shortlist explains why a seemingly attractive program has a blocker. Test with five founders using their real project stage. Ask them to find a plausible opportunity and explain one reason a different program does not fit. Compare time and mistakes with their usual search. Alternate which tool they use first. Record whether they open an official page and take a concrete next step within a week. Ask for consent before collecting feedback. No student usage or willingness to pay has been established.

Before expanding to a second campus, have a staff member verify the Duke entries and evaluate the upkeep needed to keep dates accurate.
