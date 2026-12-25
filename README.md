# SeedScout

[Open the private funding finder](https://seedscout-campus-ank22.lushoats4.chatgpt.site)

Explore student funding by team size, university, degree and venture stage. Each program includes the source, the award recipient or pool, key requirements and a next step.

## Run and test

Open `dist/index.html` or serve the static files with `python3 -m http.server 8000 --directory dist` and visit http://localhost:8000. Run `node --test` with Node 22 or newer. No installs, accounts, trackers, API keys or paid services are needed to run locally.

## Product behavior

- Search names, providers, descriptions, award text, checklists and next steps. Results favor phrase and distinct word matches. Search terms determine relevance, while the profile determines fit. Results may include funding with unmet criteria.
- The optional filter for hiding blocked and expired programs leaves other programs visible for further review. No fit label guarantees admission or work authorization.
- Saved programs, checklist answers and profile choices stay in this browser. Changing profile clears checklist answers. How it works includes a local reset.
- The deadlines view and calendar export exclude inferred years. Calendar events are all-day markers. Check the provider for exact times.

## Maintenance

Edit the trusted records in `dist/catalog.js`. Verify the source, campus and team requirements, award unit, deadlines and cutoff zone. Preserve uncertain dates as unconfirmed and update the review date only after checking all records. Never insert untrusted markup into the catalog. The site is a separate static deployment of dist.

Use the synthetic queries under fixtures for debugging. These are examples, not evidence of user adoption. The blank study sheet under docs is optional for consented user testing.
