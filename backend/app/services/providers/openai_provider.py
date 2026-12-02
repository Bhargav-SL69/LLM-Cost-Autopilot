import httpx

from app.core.config import get_settings
from app.services.providers.base import ProviderResult, estimate_tokens, fallback_result

API_URL = "https://api.openai.com/v1/chat/completions"


async def complete(model: str, prompt: str) -> ProviderResult:
    settings = get_settings()
    if not settings.openai_api_key:
        return fallback_result("openai", model, prompt)

    headers = {"Authorization": f"Bearer {settings.openai_api_key}"}
    body = {"model": model, "messages": [{"role": "user", "content": prompt}]}

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(API_URL, headers=headers, json=body)
        resp.raise_for_status()
        data = resp.json()

    text = data["choices"][0]["message"]["content"]
    usage = data.get("usage", {})
    input_tokens = usage.get("prompt_tokens", estimate_tokens(prompt))
    output_tokens = usage.get("completion_tokens", estimate_tokens(text))
    return ProviderResult(text, input_tokens, output_tokens, mocked=False)
