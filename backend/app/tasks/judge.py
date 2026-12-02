"""Asynchronous LLM-as-judge quality evaluation.

Runs after a completion has already been returned to the caller: scores the
response against the original prompt using a fixed, cheap judge model and
writes the result back onto the originating RequestLog row.
"""
import re

from sqlmodel import Session

from app.core.database import engine
from app.models.db import RequestLog
from app.services.providers import anthropic_provider

JUDGE_PROVIDER_MODEL = ("anthropic", "claude-haiku-5-5")

JUDGE_PROMPT_TEMPLATE = """You are a strict quality evaluator. Given a user prompt and an AI \
response, rate how well the response answers the prompt on a 0.0-1.0 scale.

Respond in exactly this format:
SCORE: <float between 0.0 and 1.0>
RATIONALE: <one sentence>

PROMPT:
{prompt}

RESPONSE:
{response}
"""

_SCORE_RE = re.compile(r"SCORE:\s*([01](?:\.\d+)?)", re.IGNORECASE)
_RATIONALE_RE = re.compile(r"RATIONALE:\s*(.+)", re.IGNORECASE)


async def evaluate_request(request_id: int) -> None:
    with Session(engine) as session:
        log = session.get(RequestLog, request_id)
        if log is None:
            return
        prompt, response_text = log.prompt, log.response_text

    judge_prompt = JUDGE_PROMPT_TEMPLATE.format(prompt=prompt, response=response_text)
    result = await anthropic_provider.complete(JUDGE_PROVIDER_MODEL[1], judge_prompt)

    score_match = _SCORE_RE.search(result.text)
    rationale_match = _RATIONALE_RE.search(result.text)
    score = float(score_match.group(1)) if score_match else None
    rationale = rationale_match.group(1).strip() if rationale_match else result.text[:200]

    with Session(engine) as session:
        log = session.get(RequestLog, request_id)
        if log is None:
            return
        log.quality_score = score
        log.quality_rationale = rationale
        session.add(log)
        session.commit()
