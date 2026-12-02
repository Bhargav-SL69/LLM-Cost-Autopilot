from fastapi import APIRouter

from app.models.schemas import RoutingConfig
from app.services.routing_config_loader import load_routing_config, save_routing_config

router = APIRouter(prefix="/config", tags=["config"])


@router.get("/routing", response_model=RoutingConfig)
async def get_routing_config():
    return load_routing_config()


@router.put("/routing", response_model=RoutingConfig)
async def update_routing_config(config: RoutingConfig):
    save_routing_config(config)
    return config
