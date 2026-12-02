from datetime import datetime

from pydantic import BaseModel, Field


class CompletionRequest(BaseModel):
    prompt: str = Field(min_length=1)
    force_tier: str | None = None
    force_model: str | None = None


class CompletionResponse(BaseModel):
    id: int
    tier: str
    provider: str
    model: str
    response_text: str
    input_tokens: int
    output_tokens: int
    cost_usd: float
    latency_ms: float
    status: str
    savings_usd: float = 0.0
    savings_percent: float = 0.0
    complexity_score: float = 1.0
    detected_signals: list[str] = Field(default_factory=list)
    classification_reasoning: str = ""


class ModelInfo(BaseModel):
    provider: str
    model: str
    tier: str
    input_cost_per_1k: float
    output_cost_per_1k: float


class AgentInfo(BaseModel):
    provider: str
    model: str
    tier: str
    name: str
    creature_type: str
    personality: str
    accent_color: str
    secondary_color: str
    status: str = "online"
    is_local: bool = False
    quote: str = ""


class StatsSummary(BaseModel):
    total_requests: int
    total_cost_usd: float
    total_savings_usd: float = 0.0
    avg_latency_ms: float
    avg_quality_score: float | None
    requests_by_provider: dict[str, int]
    requests_by_tier: dict[str, int]
    cost_by_provider: dict[str, float]


class RequestLogOut(BaseModel):
    id: int
    created_at: datetime
    prompt: str
    tier: str
    provider: str
    model: str
    input_tokens: int
    output_tokens: int
    cost_usd: float
    latency_ms: float
    status: str
    savings_usd: float = 0.0
    complexity_score: float = 1.0
    quality_score: float | None
    quality_rationale: str | None


class TierMapping(BaseModel):
    provider: str
    model: str


class RoutingConfig(BaseModel):
    tiers: dict[str, TierMapping]
