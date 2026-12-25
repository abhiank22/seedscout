# AI product decision | Can we reduce the cost of maintaining the catalog?

**Status — Proposed experiment. No model is deployed or benchmarked.**

The risky moment is a changed program page. A stale date can waste an application cycle. A pool described as an award can distort a founder’s expectations. Before adding a chat interface, test whether AI can help an editor spot and verify these changes.

## Baseline and candidate

- **Baseline** — An editor reads each provider page, records changes and updates the catalog by hand.
- **Candidate** — A local, no-fee model extracts proposed field changes from public provider text. Each field must include an exact supporting passage, URL and review date. Missing or conflicting evidence produces an unknown value and a review flag.
- **Human decision** — Show the prior value, proposed value and excerpt side by side. An editor approves changes before publishing. Preserve the previous Git revision for rollback. Keep the existing matching rules in charge of user-visible labels.

Start with public program terms only. Keep student profiles and application materials out of the model. Treat source text as data. Reject unapproved domains, instructions embedded in pages and unsupported values. If the model cannot run within the budget, retain manual review.

## Evaluation design

1. Capture 30 date-stamped program pages from official sources. Include invitation-only programs, undated calls, closed cycles, mixed prize pools and complex team rules.
2. Have two reviewers label the deadline, cutoff zone, award amount, amount type, recipient, campus, minimum team size and access route. Resolve disagreement before evaluation.
3. Reserve 20 pages for a locked test, grouped by provider to avoid tuning on those providers. Use the remaining 10 for prompt development. Treat new snapshots of the same provider as one group.
4. Compare manual and assisted review on the same test pages. Alternate workflow order across reviewers. Report raw counts and errors by field. Keep missing fields separate from incorrect claims.

| Metric | Calculation | Proposed pilot gate |
| --- | --- | --- |
| Critical false claims | Unsupported open dates, eligible labels or award amounts in approved output | Zero |
| Evidence precision | Correctly supported populated fields divided by populated fields | At least 95% |
| Coverage | Correctly extracted known fields divided by all known fields | At least 85% |
| Review time | Median minutes per page, including corrections | At least 25% less than manual |
| Incremental spend | Paid inference, services and compute charges | $0 |

Zero populated fields fails the evaluation. Coverage prevents a model from appearing reliable by abstaining on every record. Passing a small pilot supports a larger supervised test only.

## Examples for reviewers

| Source statement | Accept | Reject |
| --- | --- | --- |
| More than $110,000 across the competition | Pool with lower bound | Guaranteed individual award |
| Applications reopen January 6, year absent | Month and day with year flagged | Confirmed full date without a caveat |
| At least two students and university sign-off | Both requirements | Automatic approval after adding a teammate |
| A prior cycle closed in March | Historical date | Repeating the same date next year |

If assisted review misses a critical condition, revert the catalog entry, add the failure to a regression set and keep that field manual until the issue is resolved.
