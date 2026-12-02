import time
from dataclasses import dataclass, field

from app.services import registry
from app.services.classifier import ClassificationDetail, classify_detailed
from app.services.providers import (
    anthropic_provider,
    google_provider,
    ollama_provider,
    openai_provider,
)
from app.services.providers.base import ProviderResult
from app.services.routing_config_loader import load_routing_config

_DISPATCH = {
    "openai": openai_provider.complete,
    "anthropic": anthropic_provider.complete,
    "google": google_provider.complete,
    "ollama": ollama_provider.complete,
}

BASELINE_MODEL = ("openai", "gpt-4o")


@dataclass
class RouteResult:
    tier: str
    provider: str
    model: str
    response_text: str
    input_tokens: int
    output_tokens: int
    cost_usd: float
    latency_ms: float
    mocked: bool
    savings_usd: float = 0.0
    savings_percent: float = 0.0
    complexity_score: float = 1.0
    detected_signals: list[str] = field(default_factory=list)
    classification_reasoning: str = ""


def _resolve_provider_model(
    prompt: str, force_tier: str | None, force_model: str | None
) -> tuple[str, str, str, ClassificationDetail]:
    detail = classify_detailed(prompt)

    if force_model:
        for spec in registry.list_models():
            if spec.model == force_model:
                return "manual", spec.provider, spec.model, detail
        raise ValueError(f"Unknown model '{force_model}'")

    config = load_routing_config()
    tier = force_tier or detail.tier
    if tier not in config.tiers:
        raise ValueError(f"Unknown tier '{tier}'")
    mapping = config.tiers[tier]
    return tier, mapping.provider, mapping.model, detail


async def route_and_complete(
    prompt: str, force_tier: str | None = None, force_model: str | None = None
) -> RouteResult:
    tier, provider, model, detail = _resolve_provider_model(prompt, force_tier, force_model)

    dispatch = _DISPATCH[provider]
    start = time.perf_counter()
    result: ProviderResult = await dispatch(model, prompt)
    latency_ms = (time.perf_counter() - start) * 1000

    spec = registry.get_model_spec(provider, model)
    cost_usd = (
        (result.input_tokens / 1000) * spec.input_cost_per_1k
        + (result.output_tokens / 1000) * spec.output_cost_per_1k
    )

    # Compute baseline comparison against flagship GPT-4o
    baseline_spec = registry.get_model_spec(BASELINE_MODEL[0], BASELINE_MODEL[1])
    baseline_cost = (
        (result.input_tokens / 1000) * baseline_spec.input_cost_per_1k
        + (result.output_tokens / 1000) * baseline_spec.output_cost_per_1k
    )
    savings_usd = max(0.0, baseline_cost - cost_usd)
    savings_percent = round((savings_usd / baseline_cost) * 100.0, 1) if baseline_cost > 0 else 0.0

    detected_signals = list(detail.detected_keywords)
    if detail.has_code:
        detected_signals.append("code_structure")
    if detail.word_count > 60:
        detected_signals.append("long_context")

    return RouteResult(
        tier=tier,
        provider=provider,
        model=model,
        response_text=result.text,
        input_tokens=result.input_tokens,
        output_tokens=result.output_tokens,
        cost_usd=cost_usd,
        latency_ms=latency_ms,
        mocked=result.mocked,
        savings_usd=savings_usd,
        savings_percent=savings_percent,
        complexity_score=detail.complexity_score,
        detected_signals=detected_signals,
        classification_reasoning=detail.reasoning_summary,
    )
