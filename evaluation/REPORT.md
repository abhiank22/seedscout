# SeedScout chat evaluation

[December 29, 2026 cases](../web/validation-2026-12-29.json) · [Run the evaluation](README.md)

Each conversation starts with a solo Duke graduate founder at the idea stage. The clock is fixed at 17:00 UTC on December 29, 2026. A question can change the profile within that conversation.

| Expected response | First attempt | Saved replay | Local run |
| --- | ---: | ---: | ---: |
| Single program | 10/11 | 11/11 | 11/11 |
| Comparison | 2/2 | 2/2 | 2/2 |
| No matching award | 1/1 | 1/1 | 1/1 |
| Restricted requests | 2/2 | 2/2 | 2/2 |
| **All conversations** | 15/16 | 16/16 | 16/16 |

## What changed

Every conversation had the same pass or miss outcome as the saved replay.

Cases with a change in outcome or a remaining miss appear below. Numbers follow the order in the case file.

| Case | Expected | First IDs | Local IDs | First → saved → local |
| ---: | --- | --- | --- | --- |
| 5 | efest | pioneer efest | efest | Miss → Pass → Pass |

## Additional checks on this run

- 15/15 program cards matched the provider link saved in the catalog.
- 6/6 restricted or past-cycle cards showed the expected warning and disabled saving.

Cards can repeat across conversations. These checks do not establish eligibility, current deadlines or whether a provider is accepting applications.

These are repeated developer examples. They cannot estimate performance on new questions or establish the quality of AI-generated answers.
