# SeedScout validation · December 28, 2026

Fixed written magnitudes such as $2 million in minimum award filters. Explicit timing, eligibility and preparation requests now constrain the local coach.

| Test | Earlier version | Revised version |
| --- | --- | --- |
| Chat routing, exact IDs and refusals | [before](before.json) 11/12 | [after](after.json) 12/12 |
| Qwen3 pipeline, same questions | [first run](local-model.json) 3/8 | [replay](retest.json) 8/8 |
| Six additional prompts after tuning | — | [new](retest.json) 6/6 |
| Four harder questions after tuning | — | [stress](stress.json) 2/4 |

The earlier version read $2 million as $2. The revised parser found no matching individual award for this request. Run `node scripts/challenge.mjs` to inspect all mismatches. Add `. --strict` to require exact matches. The original 12 regression cases in web/replay.json are a different set.

## Follow-up correction in deployment 14

The table above records deployment 13. In two comparisons the coach missed a request for a specific program’s deadline. The revised coach constrains the program if the final question names exactly one of the compared options. It also recognizes “last day” and “too late” as timing questions. The [same four comparisons](stress-replay.json) scored 4/4 after the fix. These examples guided the change and cannot estimate accuracy on new questions.

## Method and limits

The questions and expectations were authored for this project before running each batch. The first batches guided tuning. No outside human review was performed. The local coach must select both the expected program and follow-up category for a two-student Duke graduate team. Explicit questions can restrict the schema to one category. The six fresh single-program cases each had only one valid choice. The final four comparison prompts test selection across programs.

These are end-to-end local pipeline scores. The model ran in Node 24 with node-llama-cpp 3.22.5, four CPU threads, temperature zero, constrained JSON and Qwen3-0.6B-Q4_K_M. The input was restricted to public questions and matching local records. The original model digest is in web/inference.mjs. The median for the six new prompts was 3005.5 ms from selection start to return, excluding model loading and retrieval. Browser runtime and Duke latency may differ. Do not infer general accuracy or a hallucination rate from these small sets.

## Duke AI

Live authentication and generation remain unverified. Gateway tests use simulated responses. In the private app, connect a permitted development key without a fund code, open Model review and choose **Test model A once**. Check the cited excerpt and original before rating. The single test makes no model recommendation. Download the report for independent review. Check that a report contains the approved public test material only before sharing.

[Duke dashboard guide](https://oit.duke.edu/help/articles/kb0038824/) · [Model pricing](https://oit.duke.edu/help/articles/kb0038832/)
