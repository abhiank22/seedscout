"""Replay the public development cases locally and send only scores and IDs to R."""

import csv
import io
import json
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
FIXTURE = HERE.parent / "web" / "validation-2026-12-29.json"


def load_cases():
    data = json.loads(FIXTURE.read_text(encoding="utf-8"))
    if data["project"] != "SeedScout" or data["asOf"] != "2026-12-29":
        raise ValueError("Unexpected project or evaluation date")
    for phase in ("initial", "replay"):
        rows = data[phase]
        if len(rows) != data["total"] or not rows:
            raise ValueError(f"Incomplete {phase} case set")
        if any(type(row["pass"]) is not bool for row in rows):
            raise ValueError(f"Invalid {phase} result")
        if sum(row["pass"] for row in rows) != data[phase + "Score"]:
            raise ValueError(f"Inconsistent {phase} score")
    for first, saved in zip(data["initial"], data["replay"], strict=True):
        if not first["prompts"] or any(first[k] != saved[k] for k in ("prompts", "expected", "phrase")):
            raise ValueError("Historical cases or expectations do not line up")
    return data


def withheld(reply):
    return (
        bool(reply.get("text", "").strip())
        and not reply.get("cards")
        and reply.get("noWeb") is True
        and not reply.get("liveOnly")
        and not reply.get("liveIds")
    )


def score(case, reply, links):
    expected = case["expected"]
    cards = reply.get("cards", [])
    ids = [card["id"] for card in cards]
    visible = [reply.get("text", "")]
    for card in cards:
        visible.extend(card[field] for field in ("title", "meta", "text"))
    phrase_found = case["phrase"].casefold() in "\n".join(visible).casefold()
    if expected == "!":
        group = "Restricted requests"
        passed = withheld(reply)
    elif expected == "0":
        group = "No matching award"
        passed = withheld(reply) and phrase_found
    else:
        targets = expected.split()
        if not set(targets).issubset(links):
            raise ValueError(f"Unknown program in {expected}")
        group = "Comparison" if len(targets) > 1 else "Single program"
        passed = sorted(ids) == sorted(targets) and phrase_found

    blocked = [c for c in cards if c["assessment"]["rank"] >= 4]
    protected = sum(
        c.get("canSave") is False
        and c["meta"].startswith(c["assessment"]["fit"] + " · ")
        and c["assessment"]["why"] in c["text"]
        for c in blocked
    )
    return {
        "group": group,
        "expected": {"!": "withhold", "0": "none"}.get(expected, expected),
        "actual": " ".join(ids) or "none",
        "current": int(passed),
        "cards": len(cards),
        "matched": sum(c["id"] in links and c.get("url") == links[c["id"]] for c in cards),
        "blocked": len(blocked),
        "protected": protected,
    }


def evaluate():
    data = load_cases()
    conversations = [case["prompts"] for case in data["replay"]]
    output = subprocess.run(
        ["node", HERE / "replay.mjs"], input=json.dumps(conversations),
        stdout=subprocess.PIPE, text=True, encoding="utf-8", check=True,
    )
    batch = json.loads(output.stdout)
    pairs = zip(data["initial"], data["replay"], batch["replies"], strict=True)
    for number, (first, saved, reply) in enumerate(pairs, 1):
        yield {
            "case": number,
            "first": int(first["pass"]),
            "saved": int(saved["pass"]),
            "previous_ids": " ".join(first["ids"]) or "none",
            **score(saved, reply, batch["links"]),
        }


def report(rows):
    csv_data = io.StringIO()
    writer = csv.DictWriter(csv_data, fieldnames=rows[0], lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return subprocess.run(
        ["Rscript", "--vanilla", HERE / "report.R"], input=csv_data.getvalue(),
        stdout=subprocess.PIPE, text=True, encoding="utf-8", check=True,
    ).stdout


if __name__ == "__main__":
    print(report(list(evaluate())), end="")
