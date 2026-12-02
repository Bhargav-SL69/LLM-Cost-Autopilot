"""Heuristic prompt-complexity classifier.

Scores a prompt on length and lexical signals (code, multi-step reasoning
keywords) and buckets it into one of the tiers defined in routing_config.yaml.
No model call is made here -- this is a cheap, synchronous, pre-routing step.
"""
import re
from dataclasses import dataclass

REASONING_KEYWORDS = (
    "prove", "derive", "analyze", "architecture", "optimize", "algorithm",
    "trade-off", "step by step", "compare and contrast", "debug",
)
CODE_PATTERN = re.compile(r"```|def |class |function\s*\(|SELECT .* FROM", re.IGNORECASE)


@dataclass
class ClassificationDetail:
    tier: str
    complexity_score: float
    word_count: int
    has_code: bool
    detected_keywords: list[str]
    reasoning_summary: str


def classify_detailed(prompt: str) -> ClassificationDetail:
    text = prompt.strip()
    words = text.split()
    word_count = len(words)
    has_code = bool(CODE_PATTERN.search(text))
    matched_keywords = [kw for kw in REASONING_KEYWORDS if kw.lower() in text.lower()]
    keyword_hits = len(matched_keywords)

    score = 0
    score += min(word_count // 40, 4)
    score += 3 if has_code else 0
    score += keyword_hits

    # Map raw integer score into normalized 0.0 - 10.0 complexity scale
    complexity_score = min(10.0, max(0.5, round((score / 9.0) * 10.0, 1)))

    if score <= 1:
        tier = "simple"
        summary = "Short conversational prompt with minimal structural complexity."
    elif score <= 2:
        tier = "simple_plus"
        summary = "Direct question requiring concise factual answering."
    elif score <= 4:
        tier = "medium"
        summary = "Moderate length prompt requiring coherent paragraph synthesis."
    elif score <= 6:
        tier = "medium_premium"
        summary = "Multi-paragraph query with comparative or analytical scope."
    elif has_code and keyword_hits >= 2:
        tier = "local_reasoning"
        summary = "Code block detected alongside multi-step reasoning keywords."
    elif score <= 8:
        tier = "complex"
        summary = "High complexity prompt requiring domain expertise and structured reasoning."
    else:
        tier = "complex_premium"
        summary = "Maximum complexity workload: multi-step algorithmic or architectural synthesis."

    return ClassificationDetail(
        tier=tier,
        complexity_score=complexity_score,
        word_count=word_count,
        has_code=has_code,
        detected_keywords=matched_keywords,
        reasoning_summary=summary,
    )


def classify(prompt: str) -> str:
    return classify_detailed(prompt).tier
