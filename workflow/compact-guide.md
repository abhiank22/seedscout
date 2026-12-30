# One-program n8n trial

This optional CPU experiment uses the same 14-node graph and checks as the standard workflow. The model tag changes. The adapter reduces each stage’s input to the fields needed for its decision and constrains it to one program and one planner action. SeedScout restores the full required checklist before display.

1. Use a separate local test directory with Node 24. In the extracted kit, install the tested adapter dependency with `npm install --no-save --no-package-lock node-llama-cpp@3.22.5`. Use the Qwen3 0.6B Q4_K_M model file linked in the test guide. The adapter checks its digest before loading.
2. Stop any local Ollama process listening on port 11434. Run `node workflow/compact.mjs /path/to/Qwen3-0.6B-Q4_K_M.gguf`. Wait for the ready message. Keep the process on loopback.
3. From the kit root, run `node workflow/compact-graph.mjs`. Import the resulting SeedScout-compact.json in a private local n8n instance. Keep only one workflow active on the seedscout-v2 webhook path. Follow the local test guide for the webhook and bridge.
4. Use synthetic profile choices only. Inspect the returned IDs and stage durations. Compare each shortlist with the rules option. Review the original provider rules before grading. Stop the adapter and local services when finished.

Observed runs used n8n 2.50.20, two CPU threads, a 2,048-token context, constrained JSON and temperature zero. See web/workflow-trial.json for the machine results, failures and limits. The hosted app uses profile rules for shortlisting. This local adapter makes no request to Duke.
