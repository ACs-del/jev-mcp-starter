"""
Minimal Python starter for https://jevmodel.org/v1/systemone
Works with Python 3.9+ stdlib only (urllib), or drop in requests.Session.
Includes Idempotency-Key protection and automatic retry on 429 / 5xx.
"""

from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.request
import uuid
from typing import Any


def decide_with_jev(
    state: str | list[dict[str, Any]],
    questions: dict[str, dict[str, Any]],
    *,
    model: str = "jev-latest",
    api_key: str | None = None,
    endpoint: str = "https://jevmodel.org/v1/systemone",
    idempotency_key: str | None = None,
    max_retries: int = 2,
    timeout: float = 12.0,
) -> dict[str, Any]:
    key = api_key or os.environ.get("JEVMODEL_API_KEY", "")
    if not key:
        raise ValueError("Missing JEVMODEL_API_KEY")

    idem = idempotency_key or str(uuid.uuid4())
    payload = json.dumps(
        {"model": model, "state": state, "questions": questions},
        ensure_ascii=False,
    ).encode("utf-8")

    for attempt in range(max_retries + 1):
        req = urllib.request.Request(
            endpoint,
            data=payload,
            method="POST",
            headers={
                "Authorization": f"Bearer {key}",
                "Content-Type": "application/json",
                "Idempotency-Key": idem,
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                rem = resp.headers.get("X-Tokens-Remaining")
                if rem and rem.isdigit():
                    data["tokens_remaining"] = int(rem)
                return data
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="replace")
            if exc.code in (429, 500, 502, 503, 504) and attempt < max_retries:
                time.sleep(0.4 * (2 ** attempt))
                continue
            raise RuntimeError(f"Jev API HTTP {exc.code}: {err_body}") from exc

    raise RuntimeError("Jev API exhausted retries")
