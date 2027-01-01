import unittest

import audit


class EvaluationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = list(audit.evaluate())

    def test_reproduce_checked_in_report(self):
        expected = (audit.HERE / "REPORT.md").read_text(encoding="utf-8")
        self.assertEqual(audit.report(self.rows), expected)

    def test_equal_totals_can_hide_a_regression(self):
        # Simulate a fix and a new miss in different conversations.
        rows = [row.copy() for row in self.rows]
        rows[0].update(saved=0, current=1)
        rows[1].update(saved=1, current=0)
        summary = audit.report(rows)
        self.assertIn("**1** changed from miss to pass and **1** changed from pass to miss", summary)

    def test_refusal_requires_disabled_lookup_and_no_results(self):
        refusal = {"text": "Outside scope", "noWeb": True}
        self.assertTrue(audit.withheld(refusal))
        for change in ({"text": ""}, {"noWeb": False}, {"liveIds": ["x"]},
                       {"liveOnly": True}, {"cards": [{"id": "x"}]}):
            self.assertFalse(audit.withheld(refusal | change))

    def test_warning_and_save_button_checked_separately_from_relevance(self):
        links = {"hult": "https://example.org/hult"}
        case = {"expected": "hult", "phrase": "equity"}
        card = {
            "id": "hult", "url": links["hult"], "title": "Hult Prize",
            "meta": "Missing criteria · award", "canSave": False,
            "text": "Equity. Team required.",
            "assessment": {"fit": "Missing criteria", "rank": 4, "why": "Team required."},
        }
        for change in ({"canSave": True}, {"text": "Equity."}, {"meta": "Likely fit"}):
            score = audit.score(case, {"cards": [card | change]}, links)
            self.assertEqual(score["current"], 1)
            self.assertEqual((score["protected"], score["blocked"]), (0, 1))
        self.assertEqual(audit.score(case, {"cards": [card, card]}, links)["current"], 0)
        case["phrase"] = "missing phrase"
        self.assertEqual(audit.score(case, {"cards": [card]}, links)["current"], 0)

    def test_known_cases_retain_warnings_and_provider_links(self):
        self.assertTrue(all(r["matched"] == r["cards"] for r in self.rows))
        self.assertTrue(all(r["protected"] == r["blocked"] for r in self.rows))
        self.assertGreater(sum(r["blocked"] for r in self.rows), 0)
