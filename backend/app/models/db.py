from datetime import UTC, datetime

from sqlmodel import Field, SQLModel


class RequestLog(SQLModel, table=True):
    __tablename__ = "request_logs"

    id: int | None = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

    prompt: str
    tier: str
    provider: str
    model: str

    input_tokens: int
    output_tokens: int
    cost_usd: float
    latency_ms: float
    savings_usd: float = 0.0
    complexity_score: float = 1.0

    response_text: str
    status: str = "completed"

    quality_score: float | None = None
    quality_rationale: str | None = None
