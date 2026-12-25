# SeedScout | Which funding application is worth my next hour?

**Abhilash Ankola · Product lead · December 2026 · Private prototype**

I set a $0 build budget and chose a problem I could test directly with student founders. I used an AI coding assistant for research, implementation and testing. The finder uses explicit matching rules. A separate [search experiment](product-brief.md) compares three retrieval methods. My next decision is whether a model can make it cheaper to keep those rules current without reducing trust.

## One founder, two applications

Imagine a Duke graduate student working alone on a startup idea. Two applications close on January 25, 2027. The [Duke Startup Showcase](https://entrepreneurship.duke.edu/programs/duke-startup-showcase/duke-startup-showcase-current-students/) accepts an idea with one current Duke founder and requires attendance at two events. Its $110,000+ figure is the total prize pool. [VentureWell Pioneer](https://venturewell.org/student-grants/e-team-guidelines/) awards $5,000 through a university. Its [team rules](https://venturewell.org/student-grants/e-team-program-frequently-asked-questions/) require at least two active students and institutional support.

For this founder, the useful result is a decision. Check the campus event commitment first. Put Pioneer aside unless a second student joins and the invention meets the program requirements.

This is a worked example using the December 24 source review. It is not a customer interview.

## What I chose to build

| Decision | Why | Trade-off |
| --- | --- | --- |
| Start with Duke and selected cross-campus programs | I can inspect the rules and recruit local testers | Other universities get limited coverage |
| Ask about school, degree, team size and stage | A founder can see results without uploading a pitch deck | The tool cannot infer technical novelty, impact or attendance |
| Explain each mismatch and link the provider | A student can challenge a recommendation | Published requirements can change after review |
| Let users save locally and export dates | No backend, external model or paid API required | No device sync, automatic alerts or live data feed |

A grant directory is easy to replicate. The product hypothesis is that students will **rule out an unsuitable application faster and accurately explain why**. Existing products such as [Plop](https://useplop.com/) and [Signal Raise](https://www.signalraise.com/grants) already offer discovery or matching. This narrower use case still needs validation.

## What the prototype proves

The catalog has 12 records, including a past cycle. Fifteen automated tests pass, including six retrieval checks. One test exercises 90 profiles against all 12 records, checking broad constraints across 1,080 combinations. Browser checks covered a profile change, saved state after reload, checklist updates, search and calendar download.

These results establish software behavior. They do not measure user adoption, match accuracy against an independent reviewer, or time saved. No paid API or hosting expense was incurred for the prototype.

## A one-minute demo

1. Start with a Duke graduate student, solo founder, idea stage. Open the Showcase. Point out the prize pool and campus commitment.
2. Search for VentureWell. Explain the missing student requirement.
3. Change the team to two students and search again. The label changes to **Check fit**. Open the institutional and technical requirements.
4. Save an opportunity and export the deadline. End by showing the official source.

## What would change my mind?

Run five moderated sessions. Give each founder two comparable searches, one with SeedScout and one using their normal approach. Alternate order. Ask for one plausible application, one rejection and a reason for each. Verify answers independently against the providers. Record elapsed time, incorrect decisions and a follow-up action after seven days.

My pilot threshold is four of five participants identifying a plausible program and correctly explaining a blocker, with a lower median completion time than their usual search. Any serious false positive triggers a review of the affected rule. Five sessions guide the next iteration. They cannot establish market demand.

[Read the proposed AI evaluation plan](ai-evaluation.md)
