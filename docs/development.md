# SeedScout v3.3 — bounded multi-role workflow

## Web source checks · December 27, 2026

Chat checks up to three approved public pages per relevant question. Turn off **Check web sources** to use the saved library alone. Only source identifiers go to the lookup endpoint. The browser ranks the retrieved text against the question and displays matching excerpts, timestamps and original links. A retrieval timestamp records when the server read the page. It does not establish the publication date or verify the answer. Web excerpts stay separate from model input and saved records.

The lookup uses a fixed HTTPS source list, a five-minute cache per running server instance, a size limit of 1.5 MB per page and an eight-second timeout. Redirects stay on the original host or its www variant. Failed reads retain a manual source link. Pages requiring JavaScript or blocking automated requests may have no usable text. This version does not crawl the open internet or automatically rewrite the library.

Try **Find new funding beyond the catalog** or **When is the Duke Startup Showcase deadline?**. A single explicit date next to a recognized deadline phrase can flag a possible difference. Multiple deadlines, time zones and dates without a year still need human review. The application plan keeps its saved dates.

Run `node --test` for offline checks. The local server includes the same source lookup. The hosted build uses `node scripts/build.mjs` followed by `node scripts/validate-artifact.mjs`. Source files live under `web/` and `worker/`.


The customer interface uses **Shortlist → Find matches** for profile-based ranking. Open `project.html` directly for the local kit and evaluation evidence. The three-agent option remains in the local edition.

## Local model pilot · 3.3 · December 26, 2026

The existing chat still runs without downloading a model. Choose **On-device AI** inside chat to use [Qwen3 0.6B](https://huggingface.co/unsloth/Qwen3-0.6B-GGUF/blob/main/Qwen3-0.6B-Q4_K_M.gguf). Download the 397 MB model on demand or choose the same file from disk. Loading requires a capable computer with free memory. The app verifies the expected file digest before inference. Use the Qwen3 button under a supported response, then unload the model when finished. Reloading clears it from this tab. The selected file is processed locally.

**Observed results** — 6 of 6 CPU calls returned a permitted selection. Two additional prompts skipped the model. Median call time was 4.38 seconds, excluding model startup and download. See Qwen-trial.json for individual prompts, selected IDs and measured times. These developer checks do not establish answer accuracy or usefulness.

The compact model selects one allowed candidate ID and one verification action. The app uses the provider record to render the next step. The app withheld the model for a restricted program and a visa question. Timing and eligibility still require verification with the provider. The 15-program snapshot and the separate local n8n graph are unchanged. This trial covers chat only.

A separate Chrome preview test exercised real inference with the same verified weights served locally using [wllama 4.1.0](https://github.com/ngxson/wllama). The hosted off-site transfer, other devices, Chrome native drafting and Ollama 4B have not been verified. No paid inference provider is connected. Historical evidence follows.


## Try Ask Scout in the private demo

Choose Ask Scout and compare Co-Lab and Pioneer. Ask “What if we are two students?” The assessment should change for Pioneer, with the award still paid to the institution. Verify the date warning for Co-Lab. Save only if desired, then start a new chat. The permanent profile should be unchanged. On a supported browser, try the optional AI next-step button and check the result against the provider. The model may need downloading. The workflow below is a separate test.

Run `node --test` to include chat coverage. Optional AI drafting needs a compatible browser.

[Open the private funding finder](https://seedscout-campus-ank22.lushoats4.chatgpt.site)

Explore student funding by team size, university, degree and venture stage. Each program includes the source, the award recipient or pool, key requirements and a next step.

## Workflow
See the Workflow tab for the hosted deterministic rehearsal, full PRD and evaluation evidence. Real AI generation is local-only. Download and extract the kit, follow web/SeedScout-Test-Guide.md, import web/SeedScout-n8n-workflow.json into self-hosted n8n 2.50.20, publish locally only, and run node local-server.mjs. The app validates model outputs and never submits applications. The v3.1 catalog and graph passed 33 Node tests and four local n8n checks with simulated model replies. Real Qwen inference remains untested. No user-level model accuracy or time savings measured.

## Run and test

Open `web/index.html` or serve the static files with `python3 -m http.server 8000 --directory dist` and visit http://localhost:8000. Run `node --test` with Node 22 or newer. No installs, accounts, trackers, API keys or paid services are needed to run locally.

## Product behavior

- Search names, providers, descriptions, award text, checklists and next steps. Results favor phrase and distinct word matches. Search terms determine relevance, while the profile determines fit. Results may include funding with unmet criteria.
- The optional filter for hiding blocked and expired programs leaves other programs visible for further review. No fit label guarantees admission or work authorization.
- Save from Discover or in bulk from Workflow to Plan. Track manual application status, source-review date, checklist and export CSV. All plan state stays in this browser; unsaving removes plan status. Changing profile clears checklist and source-review flags. How it works includes a local reset.
- The deadlines view and calendar export exclude inferred years. Calendar events are all-day markers. Check the provider for exact times.

## Maintenance

Edit the trusted records in `web/catalog.js`. Verify the source, campus and team requirements, award unit, deadlines and cutoff zone. Preserve uncertain dates as unconfirmed and record per-entry review dates; keep the base review date for unchanged records. Update catalogRevision whenever the catalog changes, rebuild graph and rerun tests. Never insert untrusted markup into the catalog. The site is a separate static deployment of dist.

Use the synthetic queries under fixtures for debugging. These are examples, not evidence of user adoption. The blank study sheet under docs is optional for consented user testing.
