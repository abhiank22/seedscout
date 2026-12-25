# Retrieval diagnostic · design before first run

Evaluate the ordering of all 12 catalog records, including archived entries, independently of eligibility. One target per query, 12 name lookups and 24 descriptions of intent. Cases are synthetic, written by the same AI assistant that has seen the catalog. None represent user feedback. This is an exploratory diagnostic and not a blind test.

Compare the existing contiguous-substring behavior in default profile order on December 24 with a distinct-word overlap baseline and word TF–IDF cosine ranking on the same seven searchable fields (name, issuer, type, rationale, description, amount and default fit). Tokenize case-insensitively into alphanumeric words of at least two characters. Ignore a fixed set of common English words for both word methods. Drop zero-score results. Break ties in default display order.

Primary metric is target in top three on intent queries. Secondary metrics are target first, name regressions and mean reciprocal rank (zero for absent targets). Include errors and ambiguous labels. No tuning on this set. Only recommend a user pilot if the candidate beats overlap on intent top three without losing a top-three name target. No automatic rollout. Keep eligibility rules independent and never translate text similarity into eligibility or award probability.
