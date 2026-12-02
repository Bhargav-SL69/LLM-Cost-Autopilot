import httpx

from app.core.config import get_settings
from app.services.providers.base import ProviderResult, estimate_tokens, fallback_result

API_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"


async def complete(model: str, prompt: str) -> ProviderResult:
    settings = get_settings()
    if not settings.google_api_key:
        return fallback_result("google", model, prompt)

    url = API_URL.format(model=model)
    body = {"contents": [{"parts": [{"text": prompt}]}]}

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(url, params={"key": settings.google_api_key}, json=body)
        resp.raise_for_status()
        data = resp.json()

    text = data["candidates"][0]["content"]["parts"][0]["text"]
    usage = data.get("usageMetadata", {})
    input_tokens = usage.get("promptTokenCount", estimate_tokens(prompt))
    output_tokens = usage.get("candidatesTokenCount", estimate_tokens(text))
    return ProviderResult(text, input_tokens, output_tokens, mocked=False)
