from collections import defaultdict

from fastapi import APIRouter
from sqlmodel import Session, select

from app.core.database import engine
from app.models.db import RequestLog
from app.models.schemas import RequestLogOut, StatsSummary

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/summary", response_model=StatsSummary)
async def get_summary():
    with Session(engine) as session:
        logs = session.exec(select(RequestLog)).all()

    total_requests = len(logs)
    total_cost = sum(log.cost_usd for log in logs)
    total_savings = sum(getattr(log, "savings_usd", 0.0) or 0.0 for log in logs)
    avg_latency = sum(log.latency_ms for log in logs) / total_requests if total_requests else 0.0

    scored = [log.quality_score for log in logs if log.quality_score is not None]
    avg_quality = sum(scored) / len(scored) if scored else None

    by_provider: dict[str, int] = defaultdict(int)
    by_tier: dict[str, int] = defaultdict(int)
    cost_by_provider: dict[str, float] = defaultdict(float)
    for log in logs:
        by_provider[log.provider] += 1
        by_tier[log.tier] += 1
        cost_by_provider[log.provider] += log.cost_usd

    return StatsSummary(
        total_requests=total_requests,
        total_cost_usd=total_cost,
        total_savings_usd=total_savings,
        avg_latency_ms=avg_latency,
        avg_quality_score=avg_quality,
        requests_by_provider=dict(by_provider),
        requests_by_tier=dict(by_tier),
        cost_by_provider=dict(cost_by_provider),
    )


@router.get("/requests", response_model=list[RequestLogOut])
async def list_requests(limit: int = 50):
    with Session(engine) as session:
        logs = session.exec(
            select(RequestLog).order_by(RequestLog.id.desc()).limit(limit)
        ).all()
    return logs
