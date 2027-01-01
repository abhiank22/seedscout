import json
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from retrieval import CASES, HERE, METHODS, app, evaluate, grade


class RetrievalTest(unittest.TestCase):
    client = TestClient(app)

    def test_all_methods_return_canonical_source(self):
        query, source_id = CASES[0]
        for method in METHODS:
            with self.subTest(method=method):
                response = self.client.post(
                    "/search", json={"query": query, "method": method, "limit": 1}
                )
                self.assertEqual(response.status_code, 200)
                result = response.json()
                self.assertEqual(result["status"], "matches")
                self.assertEqual(len(result["sources"]), 1)
                source = result["sources"][0]
                self.assertEqual(source["id"], source_id)
                self.assertTrue(source["url"].startswith("https://"))
                self.assertNotIn("keywords", source)

    def test_abstentions(self):
        for method in METHODS:
            response = self.client.post(
                "/search", json={"query": CASES[-1][0], "method": method}
            )
            self.assertEqual(
                response.json(), {"method": method, "sources": [], "status": "abstain"}
            )

    def test_limits_and_unknown_options(self):
        for fields in [
            {"query": " "},
            {"query": "a" * 501},
            {"limit": 0},
            {"limit": 4},
            {"method": "remote"},
            {"model": "file"},
        ]:
            response = self.client.post("/search", json={"query": "test", **fields})
            self.assertEqual(response.status_code, 422)

    def test_score_requires_full_batch(self):
        with self.assertRaises(ValueError):
            grade([])

    def test_development_regression(self):
        snapshot = json.loads((HERE / "results.json").read_text())
        result = self.client.get("/benchmark").json()
        self.assertEqual(result["source_count"], snapshot["source_count"])
        for method in METHODS:
            self.assertEqual(result["scores"][method], snapshot["scores"][method])
            self.assertEqual(result["scores"][method]["withheld"], 3)

    def test_llm_cannot_invent_a_source(self):
        from retrieval import run_node

        def fake(script, data, *args, **kwargs):
            if script == "source.mjs":
                return run_node(script, data)
            self.assertTrue(all("expected" not in job for job in data))
            return {"predictions": [{"id": "bogus", "invalid": False} for _ in data]}

        with (
            patch("retrieval.run_node", side_effect=fake),
            self.assertRaisesRegex(ValueError, "unknown source"),
        ):
            evaluate("mock.gguf")

    def test_profile_and_warnings(self):
        invalid = self.client.post(
            "/search", json={"query": "Pioneer", "profile": {"team": "unspecified"}}
        )
        self.assertEqual(invalid.status_code, 422)
        from retrieval import compare

        for team, missing in [("Solo founder", True), ("2 students", False)]:
            rows, _ = compare(
                ["Pioneer"], profile={"team": team}, asOf="2026-12-31T12:00:00Z"
            )
            self.assertEqual(rows["pioneer"]["fit"] == "Missing criteria", missing)
        rows, _ = compare(["Pioneer"], asOf="2028-06-01T12:00:00Z")
        self.assertEqual(rows["pioneer"]["fit"], "Past cycle")
