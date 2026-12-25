# SeedScout technical interview guide

## The 45-second walkthrough

I started with a choice a student can make today. Should I spend time applying for this grant? I built a small, rules-based finder with AI assistance and compared three ways of searching its catalog. When someone searched for prototype materials, every method missed the right program because the word “materials” was in a checklist that search ignored. I expanded the searchable fields and reran the same examples. Word overlap then found 22 of 24 intended programs in the first three results. That is a diagnostic on authored examples. I would test it with fresh queries before changing the default.

## Architecture you can draw from memory

1. **Input.** A browser loads a static HTML page, CSS for layout and JavaScript for behavior. The catalog ships with the page. No model call or database query runs for each search.
2. **Screening.** A function compares four profile choices with curated rules. Deadlines, campus and team checks shape the label. Requirements such as intellectual property, work authorization and innovation quality are outside the screen.
3. **Retrieval.** The finder uses phrase matching. The portfolio lab compares three approaches with a fixed profile and date. It can rank a past program highly because relevance and availability are separate questions.
4. **State.** Bookmarks and checklists live in localStorage on one device and origin. The portfolio copy and original site do not share them. Calendar export builds an all-day ICS file. There is no reminder service.
5. **Delivery.** GitHub hosts the private source. The private portfolio is a separate static deployment. Git pushes alone do not update that deployment.

## How the search works

Imagine the query “prototype materials”. A substring filter looks for those words together, in order. Overlap awards one point per distinct shared word. A word appearing twice still counts once.

TF-IDF turns each document into a list of word weights. With 12 records, a term present in one record has a weight multiplier of about 2.87, while a word present in every record has a multiplier of 1. The implementation uses 1 + ln((1 + record count) / (1 + records containing the term)). Multiply by term frequency, then divide the vector by its length. The dot product of normalized vectors is cosine similarity. This reduces the advantage of long documents.

These are lexical information retrieval methods. TF-IDF learns word frequency statistics from this collection. It cannot reliably recognize synonyms or reason about “without a teammate.” The current app has no LLM, neural embeddings, vector database, agent or retrieval-augmented generation (RAG). A language model helped build and document it.

## What to say about the numbers

| Metric | Question | Example |
| --- | --- | --- |
| Hit@1 | Was the assigned target first? | Expanded TF-IDF gets 20/24 intent queries |
| Hit@3 | Was the target anywhere in the first three? | Expanded overlap gets 22/24 |
| Mean reciprocal rank | How close to the top was the target on average? | Ranks 1, 2 and absent contribute 1, 0.5 and 0, averaging 0.5 |
| False positive | Did the app suggest a program despite a disqualifying fact? | Requires separate eligibility review |

A top-three hit is not a probability, a funding outcome or a measure of all relevant documents. The test uses one assigned target, equally many examples per program and favorable prior knowledge. The same cases were reused after the field change. Ties inherit profile order. A single intent example moves the result by 4.17 percentage points. Do not claim statistical significance, product-market fit or time saved.

The Python check independently computes scores from the same documents and profile labels. It verifies implementation agreement on target ranks. It cannot validate the relevance labels or source facts. The 90-profile loop checks broad constraints and is not 1,080 verified eligibility decisions.

## PM questions to rehearse

**Why not just use a chatbot?** A solo-founder restriction is explicit and easy to explain. An invented exception could waste hours. First measure whether a language model helps with the messy upstream task of extracting changing terms. Keep a human in charge of accepting edits.

**What would justify a model?** Collect a locked set of provider pages, require evidence spans for each field, compare with manual review and evaluate missed fields as well as unsupported values. Require human approval, critical-error monitoring and rollback. See [AI evaluation](ai-evaluation.md). For a model that charges by token, estimate cost per reviewed page as input tokens times input rate plus output tokens times output rate plus review minutes times labor cost per minute. Account for retries and failed proposals. The prototype incurred no paid service expense. Human labor still has a cost.

**How would you scale?** Separate providers, program cycles, source snapshots and field-level evidence in a database. Queue changed pages for review. Add a freshness warning and disable calendar export on unverified years. Only introduce accounts if users need cross-device continuity. A scheduled fetcher, database and account system are future work.

**What did you personally do?** Describe choosing the funding problem, setting the $0 constraint and requesting evidence. Credit the AI assistant for the research, code, synthetic cases, analysis and writing. Only claim interviews, test execution or manual code review you have actually completed.

## Five-minute technical drill

From the repository root, start with `node --test`. Run `node evaluate.js` and `node evaluate.js --expanded`. Read one result row in [the report](results.json). A rank of 0 means absent. Run `python3 check_scores.py` if NumPy and scikit-learn are available. In the portfolio, select the prototype-materials query and compare both field sets. Then inspect the Texas query and explain why the new result got worse.

### Reference reading

- [scikit-learn on text features and TF-IDF](https://scikit-learn.org/stable/modules/feature_extraction.html#tfidf-term-weighting)
- [scikit-learn on cosine similarity](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html)
- [OpenAI PM role describing evaluation and product judgment](https://openai.com/careers/product-manager-native-learning-and-credentials-san-francisco/)
- [NIST AI Risk Management Framework 1.0](https://doi.org/10.6028/NIST.AI.100-1)
