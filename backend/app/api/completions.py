import asyncio
import json
import time

from fastapi import APIRouter, BackgroundTasks, HTTPException
from fastapi.responses import StreamingResponse
from sqlmodel import Session

from app.core.database import engine
from app.models.db import RequestLog
from app.models.schemas import CompletionRequest, CompletionResponse
from app.services.router import route_and_complete
from app.tasks.judge import evaluate_request

router = APIRouter(prefix="/completions", tags=["completions"])


@router.post("", response_model=CompletionResponse)
async def create_completion(payload: CompletionRequest, background_tasks: BackgroundTasks):
    try:
        result = await route_and_complete(payload.prompt, payload.force_tier, payload.force_model)
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    with Session(engine) as session:
        log = RequestLog(
            prompt=payload.prompt,
            tier=result.tier,
            provider=result.provider,
            model=result.model,
            input_tokens=result.input_tokens,
            output_tokens=result.output_tokens,
            cost_usd=result.cost_usd,
            latency_ms=result.latency_ms,
            savings_usd=result.savings_usd,
            complexity_score=result.complexity_score,
            response_text=result.response_text,
            status="mocked" if result.mocked else "completed",
        )
        session.add(log)
        session.commit()
        session.refresh(log)
        log_id = log.id

    background_tasks.add_task(evaluate_request, log_id)

    return CompletionResponse(
        id=log_id,
        tier=result.tier,
        provider=result.provider,
        model=result.model,
        response_text=result.response_text,
        input_tokens=result.input_tokens,
        output_tokens=result.output_tokens,
        cost_usd=result.cost_usd,
        latency_ms=result.latency_ms,
        status="mocked" if result.mocked else "completed",
        savings_usd=result.savings_usd,
        savings_percent=result.savings_percent,
        complexity_score=result.complexity_score,
        detected_signals=result.detected_signals,
        classification_reasoning=result.classification_reasoning,
    )


@router.post("/stream")
async def create_completion_stream(payload: CompletionRequest, background_tasks: BackgroundTasks):
    """SSE streaming endpoint – emits classification, routing, and token events."""

    async def event_stream():
        try:
            from app.services.classifier import classify_detailed
            from app.services.routing_config_loader import load_routing_config

            # Phase 1: Classification event
            detail = classify_detailed(payload.prompt)
            await asyncio.sleep(0.15)
            yield f"data: {json.dumps({'event': 'classified', 'tier': detail.tier, 'complexity_score': detail.complexity_score, 'detected_signals': list(detail.detected_keywords), 'reasoning': detail.reasoning_summary})}\n\n"

            # Phase 2: Routing event
            config = load_routing_config()
            tier = payload.force_tier or detail.tier
            if tier not in config.tiers:
                tier = detail.tier
            mapping = config.tiers[tier]
            await asyncio.sleep(0.2)
            yield f"data: {json.dumps({'event': 'routing', 'provider': mapping.provider, 'model': mapping.model, 'tier': tier})}\n\n"

            # Phase 3: Computing (actual request)
            await asyncio.sleep(0.1)
            yield f"data: {json.dumps({'event': 'computing', 'provider': mapping.provider})}\n\n"

            t0 = time.perf_counter()
            result = await route_and_complete(payload.prompt, payload.force_tier, payload.force_model)
            latency = (time.perf_counter() - t0) * 1000

            # Phase 4: Stream response tokens
            words = result.response_text.split(" ")
            chunk_size = 3
            for i in range(0, len(words), chunk_size):
                chunk = " ".join(words[i:i + chunk_size])
                await asyncio.sleep(0.02)
                yield f"data: {json.dumps({'event': 'token', 'text': chunk + (' ' if i + chunk_size < len(words) else '')})}\n\n"

            # Phase 5: Final metadata
            with Session(engine) as session:
                log = RequestLog(
                    prompt=payload.prompt,
                    tier=result.tier,
                    provider=result.provider,
                    model=result.model,
                    input_tokens=result.input_tokens,
                    output_tokens=result.output_tokens,
                    cost_usd=result.cost_usd,
                    latency_ms=result.latency_ms,
                    savings_usd=result.savings_usd,
                    complexity_score=result.complexity_score,
                    response_text=result.response_text,
                    status="mocked" if result.mocked else "completed",
                )
                session.add(log)
                session.commit()
                session.refresh(log)
                log_id = log.id

            background_tasks.add_task(evaluate_request, log_id)

            yield f"data: {json.dumps({'event': 'done', 'id': log_id, 'tier': result.tier, 'provider': result.provider, 'model': result.model, 'input_tokens': result.input_tokens, 'output_tokens': result.output_tokens, 'cost_usd': result.cost_usd, 'latency_ms': result.latency_ms, 'savings_usd': result.savings_usd, 'savings_percent': result.savings_percent, 'complexity_score': result.complexity_score, 'detected_signals': result.detected_signals, 'classification_reasoning': result.classification_reasoning, 'status': 'mocked' if result.mocked else 'completed'})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'event': 'error', 'detail': str(e)})}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
