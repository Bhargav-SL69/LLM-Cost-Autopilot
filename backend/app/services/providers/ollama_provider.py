import httpx

from app.core.config import get_settings
from app.services.providers.base import ProviderResult, estimate_tokens, fallback_result


async def complete(model: str, prompt: str) -> ProviderResult:
    settings = get_settings()
    url = f"{settings.ollama_base_url}/api/generate"
    body = {"model": model, "prompt": prompt, "stream": False}

    try:
        async with httpx.AsyncClient(timeout=120) as client:
            resp = await client.post(url, json=body)
            resp.raise_for_status()
            data = resp.json()
    except (httpx.HTTPError, httpx.ConnectError):
        return fallback_result("ollama", model, prompt)

    text = data.get("response", "")
    input_tokens = data.get("prompt_eval_count", estimate_tokens(prompt))
    output_tokens = data.get("eval_count", estimate_tokens(text))
    return ProviderResult(text, input_tokens, output_tokens, mocked=False)
