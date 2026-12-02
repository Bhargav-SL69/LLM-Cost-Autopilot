import yaml

from app.core.config import get_settings
from app.models.schemas import RoutingConfig, TierMapping

settings = get_settings()


def load_routing_config() -> RoutingConfig:
    with open(settings.routing_config_path, "r", encoding="utf-8") as f:
        raw = yaml.safe_load(f)
    tiers = {name: TierMapping(**mapping) for name, mapping in raw["tiers"].items()}
    return RoutingConfig(tiers=tiers)


def save_routing_config(config: RoutingConfig) -> None:
    raw = {"tiers": {name: mapping.model_dump() for name, mapping in config.tiers.items()}}
    with open(settings.routing_config_path, "w", encoding="utf-8") as f:
        yaml.safe_dump(raw, f, sort_keys=False)
