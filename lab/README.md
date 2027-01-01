# SeedScout local search experiment

Which method puts the expected funding program first? This optional FastAPI service uses the same 15 programs as the repository. It runs separately from the public demo.

## Decision

The JavaScript search ranked Rice above Hult for a question naming the Hult prize. Both vector methods corrected that one case. More testing on ambiguous names and deadlines is needed before switching.

| Development run | Correct first result | Withheld when expected |
| --- | ---: | ---: |
| JavaScript baseline | 9/10 | 3/3 |
| Word TF-IDF | 10/10 | 3/3 |
| Character TF-IDF | 10/10 | 3/3 |
| Word candidates, Qwen3 selection | 10/10 | 3/3 |
| Same candidates in reverse order, Qwen3 selection | 0/10 | 3/3 |

**Keep Qwen3 experimental.** Its selection changed for all ten questions when we reversed the options. This observation applies to this constrained prompt, model file and runner. It does not establish how Qwen3 performs on other tasks. The three refusals were enforced before model inference.

[Review the prompts](cases.json) · [Inspect misses and prompt timing](results.json) · [Open the adapter](source.mjs)

These are small, hand-written development cases with one expected ID per question. They test source selection. They cannot establish answer quality, independent accuracy, time savings or user impact. Future evaluation should include independently labelled queries, multiple acceptable sources and more near misses.

## Run from the repository root

Tested with Python 3.12, Node.js 24 and SQLite with extension loading on Linux x64. No account, API key or paid endpoint is required. Install packages once. The Python API calls the existing JavaScript through Node on this machine.

```sh
python3.12 -m venv lab/.venv
. lab/.venv/bin/activate
python -m pip install -r lab/requirements.txt
python -m unittest discover -s lab -p 'test_*.py'
python lab/retrieval.py
python -m uvicorn retrieval:app --app-dir lab --host 127.0.0.1 --port 8112
```

Open [interactive API docs](http://127.0.0.1:8112/docs) or try this in another terminal.

```sh
curl -sS http://127.0.0.1:8112/search -H 'Content-Type: application/json' \
  -d '{"query":"Who receives the VentureWell Pioneer award?","method":"character","profile":{"team":"2 students"}}'
curl -sS http://127.0.0.1:8112/benchmark
```

`POST /search` accepts a question up to 500 characters, an optional method (`javascript` by default, `word` or `character`) and a limit from 1 to 3. The adapter runs the existing `rankPrograms` search and `assess` eligibility checks. Results include the original fit and reason, including missing criteria and expired cycles. A match is a program to inspect, not an eligibility decision. The benchmark uses the default Duke solo graduate profile on 2026-12-31. Interactive searches use the current date and accept a `profile` object with the values defined in [match.js](../web/match.js).

The vector methods run only on questions for which the baseline found a result. They independently rank the full collection using scikit-learn TF-IDF vectors and cosine distance in an in-memory SQLite vec0 table. These are lexical vectors. No remote embedding service is used. The table is rebuilt for each batch or search to keep this experiment isolated. This design favors reproducibility on a small corpus over throughput. Keep the service on loopback. It has no authentication or production rate limits.

## Run a local LLM comparison

The CLI can additionally test the same [Qwen3-0.6B Q4_K_M weights](https://huggingface.co/unsloth/Qwen3-0.6B-GGUF/resolve/main/Qwen3-0.6B-Q4_K_M.gguf) pinned in [the browser code](../web/inference.mjs). Download the file separately (about 397 MB). Use a platform with a prebuilt CPU binary for node-llama-cpp 3.22.5.

```sh
npm install --prefix lab --ignore-scripts --no-audit --no-fund --no-package-lock
python lab/retrieval.py --model /path/to/Qwen3-0.6B-Q4_K_M.gguf
```

The runner checks SHA-256, uses four CPU threads, a fresh sequence per prompt, temperature zero and a one-letter grammar. Only candidate titles and summaries, the question and the abstain option enter the prompt. Each word-vector shortlist runs twice, once in each order. Invalid selections fail the run. The reported median is prompt time only, excluding model loading, retrieval and setup. The CLI prints JSON without overwriting the saved results. Timing and selections can vary by environment.

## Run with n8n

Import [the manual workflow](benchmark.n8n.json) into a local n8n instance on the same host as the running API. Select **Execute workflow**. The HTTP node calls only the fixed local `/benchmark` endpoint. The final node summarizes each retrieval method and preserves the failures. Tested with n8n 2.50.23. This workflow runs the three retrieval methods without loading model weights. The model comparison is CLI-only. Containerized n8n requires its own networking setup.
