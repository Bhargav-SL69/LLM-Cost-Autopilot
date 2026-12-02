"""Static model catalog: pricing (USD per 1k tokens) and provider metadata.

Local Ollama models are free to run (cost_per_1k = 0); hosted provider prices
are illustrative placeholders and should be reconciled with live pricing
pages before production use.
"""
from dataclasses import dataclass


@dataclass(frozen=True)
class ModelSpec:
    provider: str
    model: str
    input_cost_per_1k: float
    output_cost_per_1k: float
    context_window: int


MODEL_CATALOG: list[ModelSpec] = [
    # OpenAI
    ModelSpec("openai", "gpt-4.1-mini", 0.00040, 0.00160, 1_047_576),
    ModelSpec("openai", "gpt-4o-mini", 0.00015, 0.00060, 128_000),
    ModelSpec("openai", "gpt-4o", 0.00250, 0.01000, 128_000),
    # Anthropic
    ModelSpec("anthropic", "claude-haiku-5-5", 0.00080, 0.00400, 200_000),
    ModelSpec("anthropic", "claude-sonnet-5-5", 0.00300, 0.01500, 200_000),
    # Google
    ModelSpec("google", "gemini-1.5-flash-8b", 0.00004, 0.00015, 1_000_000),
    ModelSpec("google", "gemini-1.5-flash", 0.00008, 0.00030, 1_000_000),
    ModelSpec("google", "gemini-1.5-pro", 0.00125, 0.00500, 2_000_000),
    # Local Ollama (free)
    ModelSpec("ollama", "llama3.2", 0.0, 0.0, 128_000),
    ModelSpec("ollama", "llama3.1", 0.0, 0.0, 128_000),
    ModelSpec("ollama", "deepseek-r1", 0.0, 0.0, 128_000),
]

_BY_KEY: dict[tuple[str, str], ModelSpec] = {(m.provider, m.model): m for m in MODEL_CATALOG}


def get_model_spec(provider: str, model: str) -> ModelSpec:
    spec = _BY_KEY.get((provider, model))
    if spec is None:
        raise KeyError(f"Unknown model '{model}' for provider '{provider}'")
    return spec


def list_models() -> list[ModelSpec]:
    return MODEL_CATALOG
