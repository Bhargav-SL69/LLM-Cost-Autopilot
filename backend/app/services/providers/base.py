from dataclasses import dataclass

from app.services.simulation import generate_simulated_completion


@dataclass
class ProviderResult:
    text: str
    input_tokens: int
    output_tokens: int
    mocked: bool


def estimate_tokens(text: str) -> int:
    """Rough token estimate (~4 chars/token) used when a provider omits usage counts."""
    return max(1, len(text) // 4)


def fallback_result(provider: str, model: str, prompt: str) -> ProviderResult:
    """Generates an intelligent simulated completion when live API keys are absent."""
    sim = generate_simulated_completion(provider, model, prompt)
    return ProviderResult(
        text=sim.text,
        input_tokens=sim.input_tokens,
        output_tokens=sim.output_tokens,
        mocked=True,
    )
