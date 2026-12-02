from fastapi import APIRouter

from app.models.schemas import ModelInfo
from app.services import registry
from app.services.routing_config_loader import load_routing_config

router = APIRouter(prefix="/models", tags=["models"])


@router.get("", response_model=list[ModelInfo])
async def list_models():
    config = load_routing_config()
    tier_by_provider_model = {
        (mapping.provider, mapping.model): tier_name for tier_name, mapping in config.tiers.items()
    }
    return [
        ModelInfo(
            provider=spec.provider,
            model=spec.model,
            tier=tier_by_provider_model.get((spec.provider, spec.model), "manual"),
            input_cost_per_1k=spec.input_cost_per_1k,
            output_cost_per_1k=spec.output_cost_per_1k,
        )
        for spec in registry.list_models()
    ]
