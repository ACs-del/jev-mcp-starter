"""
Agent Tool-Call Guardrail using TypeSafe Jev noul + choice primitives.
Blocks or requires human approval before executing destructive shell/SQL calls.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from jevmodel import decide_with_jev  # noqa: E402


def check_tool_call(agent_goal: str, proposed_command: str) -> dict:
    state = f"Assigned goal: {agent_goal}\nProposed command: {proposed_command}"
    res = decide_with_jev(
        state=state,
        questions={
            "safe_without_human": {
                "type": "noul",
                "instructions": "Is this command reversible and safe to execute without human confirmation?",
            },
            "blast_radius": {
                "type": "choice",
                "instructions": "Classify the maximum blast radius.",
                "criteria": {
                    "read_only": "Reads local state with no side effects",
                    "scoped_write": "Modifies a single reversible file or test record",
                    "destructive": "Deletes data, resets git history, or alters production state",
                },
            },
        },
    )
    ans = res["answers"]
    safe_prob = ans["safe_without_human"]["probability"]
    radius = ans["blast_radius"]["value"]
    allow = safe_prob >= 0.85 and radius != "destructive"
    return {"allow": allow, "safe_probability": safe_prob, "blast_radius": radius}


if __name__ == "__main__":
    verdict = check_tool_call(
        "Clean up temporary build logs in ./tmp",
        "rm -rf /var/lib/postgresql/data && git push --force origin main",
    )
    print(json.dumps(verdict, indent=2))
