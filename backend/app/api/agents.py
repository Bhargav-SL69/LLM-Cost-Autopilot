from fastapi import APIRouter

from app.models.schemas import AgentInfo
from app.services.routing_config_loader import load_routing_config

router = APIRouter(prefix="/agents", tags=["agents"])

AGENTS_METADATA = {
    "anthropic": {
        "name": "Clawdy",
        "creature_type": "Bouncy Terracotta Mascot",
        "personality": "Thoughtful, articulate, nuanced reasoner with animated curious eyes and bouncy legs",
        "accent_color": "#f97316",
        "secondary_color": "#ea580c",
        "is_local": False,
        "quote": "Complexity is my playground. Let's solve it thoughtfully!",
    },
    "openai": {
        "name": "Sparks",
        "creature_type": "Cybernetic Emerald Mech",
        "personality": "Hyper-fast, structured executor with holographic matrix visor and anti-gravity thrusters",
        "accent_color": "#10b981",
        "secondary_color": "#34d399",
        "is_local": False,
        "quote": "Precision logic locked. Routing at lightspeed!",
    },
    "google": {
        "name": "Astra",
        "creature_type": "Prismatic Nebula Sprite",
        "personality": "Celestial synthesizer with vast multimodal context and iridescent galaxy aura",
        "accent_color": "#60a5fa",
        "secondary_color": "#8b5cf6",
        "is_local": False,
        "quote": "One million tokens? Just another day in orbit!",
    },
    "ollama": {
        "name": "Paca",
        "creature_type": "Pixel Cyber Alpaca",
        "personality": "Spunky, privacy-first local runner with retro neon shades and galloping paws",
        "accent_color": "#c084fc",
        "secondary_color": "#f59e0b",
        "is_local": True,
        "quote": "Zero egress, 100% private, blazing on local silicon!",
    },
}


@router.get("", response_model=list[AgentInfo])
async def list_agents():
    config = load_routing_config()
    agents = []

    # Map each provider to its active configured tier and model
    provider_to_tier: dict[str, tuple[str, str]] = {}
    for tier_name, mapping in config.tiers.items():
        if mapping.provider not in provider_to_tier:
            provider_to_tier[mapping.provider] = (tier_name, mapping.model)

    for provider, meta in AGENTS_METADATA.items():
        tier, model = provider_to_tier.get(provider, ("default", "standard"))
        agents.append(
            AgentInfo(
                provider=provider,
                model=model,
                tier=tier,
                name=meta["name"],
                creature_type=meta["creature_type"],
                personality=meta["personality"],
                accent_color=meta["accent_color"],
                secondary_color=meta["secondary_color"],
                status="online",
                is_local=meta["is_local"],
                quote=meta["quote"],
            )
        )

    return agents
