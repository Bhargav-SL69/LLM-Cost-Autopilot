import httpx

from app.core.config import get_settings
from app.services.providers.base import ProviderResult, estimate_tokens, fallback_result

API_URL = "https://api.anthropic.com/v1/messages"
ANTHROPIC_VERSION = "2023-06-01"


async def complete(model: str, prompt: str) -> ProviderResult:
    settings = get_settings()
    if not settings.anthropic_api_key:
        return fallback_result("anthropic", model, prompt)

    headers = {
        "x-api-key": settings.anthropic_api_key,
        "anthropic-version": ANTHROPIC_VERSION,
    }
    body = {
        "model": model,
        "max_tokens": 1024,
        "messages": [{"role": "user", "content": prompt}],
    }

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(API_URL, headers=headers, json=body)
        resp.raise_for_status()
        data = resp.json()

    text = "".join(block.get("text", "") for block in data.get("content", []))
    usage = data.get("usage", {})
    input_tokens = usage.get("input_tokens", estimate_tokens(prompt))
    output_tokens = usage.get("output_tokens", estimate_tokens(text))
    return ProviderResult(text, input_tokens, output_tokens, mocked=False)
