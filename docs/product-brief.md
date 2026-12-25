# SeedScout · Product brief and validation plan

**Decision on December 24, 2026** — Keep the current finder available privately. Test expanded word overlap in the portfolio lab. Defer weighted search rollout, automatic extraction and campus expansion.

## User and decision

A student with a venture idea and one evening to apply needs to compare funding opportunities without mistaking a prize pool for a personal award. The working hypothesis is that seeing a blocker alongside a next step reduces wasted application effort. This is a founder observation, pending independent interviews.

## What desk research established

| Primary source | Observed offer or constraint | Product implication |
| --- | --- | --- |
| [Duke I&E](https://entrepreneurship.duke.edu/startup-support/funding/) | Tailored opportunity updates | Compare with existing campus communications |
| [Plop](https://useplop.com/) | Center-branded board with editorial approval and alerts, listed at $600 per year | Ask staff what verification costs them. The posted price is not evidence of purchases |
| [Signal Raise](https://www.signalraise.com/grants) | Grant search, saved scores and upcoming deadlines | Search and reminders alone are weak differentiation |
| [Duke Showcase](https://entrepreneurship.duke.edu/programs/duke-startup-showcase/duke-startup-showcase-current-students/) and [VentureWell](https://venturewell.org/student-grants/e-team-program-frequently-asked-questions/) | Team rules differ even for overlapping deadlines | Explain the reason for each mismatch |
| [Co-Lab](https://colab.duke.edu/grants/) | Spring dates omit the year | Show the caveat and suppress calendar export |
| [Emergent Ventures](https://www.mercatus.org/emergent-ventures) | Restricts AI-written applications | Avoid automated application drafting |

This review covers published features and rules. It does not establish a market size, a unique feature, adoption or willingness to pay. Estimate a serviceable market only after counting relevant centers, verifying a budget range and measuring conversion. A planning model is reachable campuses × paid adoption × annual price. No inputs are validated yet.

## Requirements and boundaries

- A founder can change team size and inspect the program-specific reason without providing a name, visa status or business plan.
- A published past cycle cannot appear as an upcoming date. Inferred years and missing dates cannot create calendar exports.
- Award units distinguish a pool, individual award and institutional grant. Each detail page links to the official source.
- The search lab is separate from eligibility. A user can reproduce the baseline, inspect every failure and download the selected results.
- The prototype has no user tracking, paid API, application submission, legal determination or live data ingestion. Profiles are single-user scenarios. Mixed-campus teams need manual confirmation.

## Retrieval decision

| Method | Original first | Original top 3 | Expanded first | Expanded top 3 |
| --- | ---: | ---: | ---: | ---: |
| Phrase | 0 | 0 | 0 | 0 |
| Word overlap | 13 | 18 | 19 | 22 |
| TF-IDF | 13 | 17 | 20 | 20 |

Each column covers 24 synthetic intent queries. All methods ranked the target first for all 12 name queries. See the [original protocol](protocol.md), [first run](results.json) and [exploratory rerun](expanded.json). The expanded version adds units, timing notes, checklists and next steps after observing misses. The scores are vulnerable to catalog vocabulary, ties and ambiguous targets. Choose word overlap as the cheaper-to-explain candidate for a fresh test. Timing and compute cost have not been benchmarked.

## First user study · not yet conducted

Recruit five founders across solo and team projects. Get consent. Do not ask for confidential venture details. Use a moderated screen share or the local version while the site is private. Compare two tasks of similar difficulty and alternate the first tool. Do not show the catalog before recording the founder’s original search wording.

1. Tell me about the last time you looked for funding. What did you actually do?
2. Describe the funding need in your own words. Find a plausible program and one you would rule out. Explain why.
3. Open the source and identify the actual recipient, amount, deadline and remaining uncertainties.
4. Which requirement, if any, changed your decision? What would you do next?
5. After seven days, ask what they did. Do not treat a bookmark as an application.

Record one row per task in [pilot.csv](pilot.csv). Two reviewers should check the choices against provider terms. The primary outcome is the proportion of participants who identify both a plausible program and a correct blocker with SeedScout. Compare median completion times and document critical errors separately. Advance to a larger trial only if at least four of five succeed, median time is lower, and no critical error remains unresolved. Five participants cannot establish a reliable population effect.

## Next steps and stop conditions

1. Collect fresh, consented queries before showing the lab. Freeze cases and include no-match examples. Have two reviewers mark all acceptable programs. Compare the existing phrase search with expanded overlap. Record errors by profile and missing coverage.
2. Interview center administrators about their last update cycle, minutes per listing, corrections, current spend and purchasing authority. Pause commercialization if no repeat verification problem emerges.
3. Run the separate [AI extraction pilot](ai-evaluation.md) only if upkeep is a demonstrated bottleneck. Keep the reviewed catalog until a human approves each change. Roll back any incorrect record immediately.
