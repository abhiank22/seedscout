"""Local source retrieval and offline evaluation. No remote model calls."""

import json
import sqlite3
import subprocess
from contextlib import closing
from pathlib import Path
from statistics import median
from typing import Literal

import numpy as np
import sqlite_vec
from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict, Field
from sklearn.feature_extraction.text import TfidfVectorizer

HERE = Path(__file__).resolve().parent
CASES = json.loads((HERE / "cases.json").read_text())
app = FastAPI(title="SeedScout retrieval lab", version="1.0.0")
METHODS = ("javascript", "word", "character")


class Founder(BaseModel):
    model_config = ConfigDict(extra="forbid")
    school: Literal[
        "Duke University", "Other US university", "University outside the US"
    ] = "Duke University"
    degree: Literal["Graduate", "Undergraduate"] = "Graduate"
    team: Literal[
        "Solo founder", "2 students", "3 students", "4 students", "5+ students"
    ] = "Solo founder"
    stage: Literal["Idea stage", "Prototype", "Traction"] = "Idea stage"


class Search(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    query: str = Field(min_length=1, max_length=500)
    method: Literal["javascript", "word", "character"] = "javascript"
    limit: int = Field(default=3, ge=1, le=3, strict=True)
    profile: Founder = Field(default_factory=Founder)


def run_node(script, data, *args, timeout=10):
    proc = subprocess.run(
        ["node", str(HERE / script), *args],
        input=json.dumps(data),
        text=True,
        stdout=subprocess.PIPE,
        check=True,
        timeout=timeout,
        cwd=HERE.parent,
    )
    return json.loads(proc.stdout)


class Index:
    """Small, request-local vec0 table. Row IDs always reference canonical records."""

    def __init__(self, db, rows, method):
        self.db = db
        self.rows = rows
        if method == "word":
            self.encoder = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        else:
            self.encoder = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5))
        matrix = (
            self.encoder.fit_transform(
                " ".join((r["title"], r["title"], r["text"], r["keywords"]))
                for r in rows
            )
            .toarray()
            .astype(np.float32)
        )
        db.enable_load_extension(True)
        try:
            sqlite_vec.load(db)
        finally:
            db.enable_load_extension(False)
        db.execute(
            f"CREATE VIRTUAL TABLE sources USING vec0(embedding float[{matrix.shape[1]}] distance_metric=cosine)"
        )
        db.executemany(
            "INSERT INTO sources(rowid, embedding) VALUES (?,?)",
            ((i, row.tobytes()) for i, row in enumerate(matrix, 1)),
        )

    def lookup(self, query):
        vector = self.encoder.transform([query])
        if not vector.nnz:
            return []
        matches = self.db.execute(
            "SELECT rowid, distance FROM sources WHERE embedding MATCH ? AND k = ? ORDER BY distance",
            (vector.toarray().astype(np.float32).tobytes(), len(self.rows)),
        )
        return [
            self.rows[i - 1]["id"]
            for i, distance in sorted(matches, key=lambda x: (x[1], x[0]))
            if distance < 1
        ][:3]


def compare(queries, *, methods=METHODS, **options):
    data = run_node("source.mjs", {"queries": queries, **options})
    rows = data["rows"]
    by_id = {r["id"]: {k: v for k, v in r.items() if k != "keywords"} for r in rows}
    rankings = {"javascript": [r["baseline"][:3] for r in data["results"]]}
    for method in METHODS[1:]:
        if method not in methods:
            continue
        with closing(sqlite3.connect(":memory:")) as db:
            index = Index(db, rows, method)
            # A vector match must never turn a declined search into an answer.
            rankings[method] = [
                index.lookup(q) if allowed else []
                for q, allowed in zip(queries, rankings["javascript"], strict=True)
            ]
    return by_id, rankings


@app.post("/search")
def search(request: Search):
    sources, rankings = compare(
        [request.query], methods=(request.method,), profile=request.profile.model_dump()
    )
    matches = rankings[request.method][0][: request.limit]
    return {
        "method": request.method,
        "status": "matches" if matches else "abstain",
        "sources": [sources[key] for key in matches],
    }


def grade(predictions):
    if len(predictions) != len(CASES):
        raise ValueError("Incomplete evaluation")
    misses = []
    correct = withheld = positives = 0
    for (query, expected), predicted in zip(CASES, predictions, strict=True):
        if expected is None:
            withheld += predicted is None
        else:
            positives += 1
            correct += predicted == expected
        if predicted != expected:
            misses.append(
                {"query": query, "expected": expected, "predicted": predicted}
            )
    return {
        "top1_correct": correct,
        "answerable": positives,
        "withheld": withheld,
        "negative_cases": len(CASES) - positives,
        "misses": misses,
    }


def evaluate(model=None):
    queries = [q for q, _ in CASES]
    sources, rankings = compare(queries, asOf="2026-12-31T12:00:00Z")
    scores = {
        name: grade([ids[0] if ids else None for ids in results])
        for name, results in rankings.items()
    }
    report = {
        "project": "SeedScout",
        "source_count": len(sources),
        "cases": len(CASES),
        "suite": "development-v1",
        "scores": scores,
    }
    if model is not None:
        # Labels are never passed to the model. Abstentions bypass it entirely.
        work = [
            (i, {"query": queries[i], "choices": [sources[key] for key in ids]})
            for i, ids in enumerate(rankings["word"])
            if ids
        ]
        if not work:
            raise ValueError("No candidates available for model evaluation")
        batch = run_node(
            "rerank.mjs",
            [job for _, job in work]
            + [
                {"query": job["query"], "choices": job["choices"][::-1]}
                for _, job in work
            ],
            str(Path(model).resolve()),
            timeout=600,
        )
        # Counterbalance list position. Reversing the same choices reveals first-option bias.
        results = batch["predictions"]
        if len(results) != 2 * len(work):
            raise ValueError("Incomplete model batch")
        for key, subset in (
            ("word_then_qwen3", results[: len(work)]),
            ("qwen3_reversed_order", results[len(work) :]),
        ):
            predictions = [None] * len(CASES)
            for (i, job), result in zip(work, subset, strict=True):
                if result["invalid"]:
                    raise ValueError("Invalid model selection")
                if result["id"] is not None and result["id"] not in {
                    r["id"] for r in job["choices"]
                }:
                    raise ValueError("Model returned an unknown source")
                predictions[i] = result["id"]
            scores[key] = grade(predictions)
        report["model"] = {
            "sha256": batch["sha256"],
            "calls": len(results),
            "order_disagreements": sum(
                a["id"] != b["id"]
                for a, b in zip(results[: len(work)], results[len(work) :], strict=True)
            ),
            "multi_choice_queries": sum(len(job["choices"]) > 1 for _, job in work),
            "invalid": sum(p["invalid"] for p in batch["predictions"]),
            "median_prompt_ms": median(p["ms"] for p in batch["predictions"]),
        }
    return report


@app.get("/benchmark")
def benchmark():
    """Fixed local fixtures only. Model weights can only be selected via CLI."""
    return evaluate()


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--model", type=Path, help="Optional pinned Qwen3 GGUF file")
    args = parser.parse_args()
    print(json.dumps(evaluate(args.model), indent=2))
