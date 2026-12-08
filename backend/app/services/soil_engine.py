import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

from app.models.schemas import (
    BudgetTierComparison,
    Container,
    ContainerSummary,
    CostBreakdown,
    LocalizedText,
    PlanRequest,
    PlanResponse,
    Plant,
    SoilMixBreakdown,
    WarningTip,
)

_DATA_DIR = Path(__file__).resolve().parent.parent / "data"

# 40-30-30 lightweight terrace mix ratios (by volume)
SOIL_RATIO = 0.40
COCOPEAT_RATIO = 0.30
COMPOST_RATIO = 0.30

# Conservative bulk densities & expansion factors
GARDEN_SOIL_KG_PER_LITER = 1.25
COCOPEAT_DRY_KG_PER_EXPANDED_LITER = 5.0 / 60.0  # 60 L expanded per 5 kg dry block
VERMICOMPOST_KG_PER_LITER = 0.65
NEEM_CAKE_G_PER_LITER = 2.5

# Realistic Indian retail unit costs (INR)
GARDEN_SOIL_INR_PER_KG = 12.0
COCOPEAT_INR_PER_KG = 45.0
VERMICOMPOST_INR_PER_KG = 25.0
NEEM_CAKE_INR_PER_G = 0.08

BudgetTier = Literal["starter", "balanced", "full"]

BUDGET_TIERS: dict[BudgetTier, tuple[int, str]] = {
    "starter": (0, "Core soil mix, grow bags (if needed), and starter seed packets"),
    "balanced": (350, "Includes hand trowel, 5L watering can, and cold-pressed neem oil"),
    "full": (750, "Includes balanced kit plus trellis net, liquid seaweed, and potting mat"),
}


# ---------------------------------------------------------------------------
# Data Loader Layer (swap this section for Amazon RDS / DynamoDB in V2)
# ---------------------------------------------------------------------------


@lru_cache(maxsize=8)
def _load_json_file(filename: str) -> list[dict[str, Any]]:
    """Read and parse a JSON array file from the local data directory."""
    path = _DATA_DIR / filename
    return json.loads(path.read_text(encoding="utf-8"))


def get_all_plants() -> list[Plant]:
    """Return all plants from the catalog."""
    return [Plant(**item) for item in _load_json_file("plants.json")]


def get_all_containers() -> list[Container]:
    """Return all standard Indian HDPE grow-bag sizes."""
    return [Container(**item) for item in _load_json_file("containers.json")]


def get_all_warnings() -> list[WarningTip]:
    """Return all beginner buying traps and soil tips."""
    return [WarningTip(**item) for item in _load_json_file("warnings.json")]


# ---------------------------------------------------------------------------
# Pure Calculation Engine
# ---------------------------------------------------------------------------


def calculate_soil_mix(total_volume_liters: float) -> SoilMixBreakdown:
    """Compute 40-30-30 lightweight terrace mix weights from total volume in liters."""
    soil_vol = total_volume_liters * SOIL_RATIO
    cocopeat_vol = total_volume_liters * COCOPEAT_RATIO
    compost_vol = total_volume_liters * COMPOST_RATIO

    return SoilMixBreakdown(
        total_volume_liters=round(total_volume_liters, 2),
        garden_soil_kg=round(soil_vol * GARDEN_SOIL_KG_PER_LITER, 2),
        cocopeat_kg=round(cocopeat_vol * COCOPEAT_DRY_KG_PER_EXPANDED_LITER, 2),
        vermicompost_kg=round(compost_vol * VERMICOMPOST_KG_PER_LITER, 2),
        neem_cake_g=round(total_volume_liters * NEEM_CAKE_G_PER_LITER, 1),
    )


def _select_contextual_tips(
    warnings: list[WarningTip],
    mode: Literal["scratch", "existing_pots"],
    has_large_bag_15_plus: bool,
) -> list[WarningTip]:
    """Select relevant warnings and tips based on mode and container sizes."""
    active_triggers = {"always", mode}
    if has_large_bag_15_plus:
        active_triggers.add("large_bag_15_plus")
    return [tip for tip in warnings if tip.trigger in active_triggers]


def calculate_plan(
    request: PlanRequest,
    plants: list[Plant] | None = None,
    containers: list[Container] | None = None,
    warnings: list[WarningTip] | None = None,
) -> PlanResponse:
    """Build a complete terrace garden plan from user plant selections and mode."""
    plant_map = {p.id: p for p in (plants if plants is not None else get_all_plants())}
    container_map = {
        c.id: c for c in (containers if containers is not None else get_all_containers())
    }
    warning_list = warnings if warnings is not None else get_all_warnings()

    container_counts: dict[str, int] = {}
    total_pots = 0

    for selection in request.plants:
        plant = plant_map.get(selection.plant_id)
        if plant is None:
            raise ValueError(f"Unknown plant_id: {selection.plant_id}")
        cid = plant.recommended_container_id
        if cid not in container_map:
            raise ValueError(f"Unknown container_id '{cid}' for plant '{plant.id}'")
        container_counts[cid] = container_counts.get(cid, 0) + selection.count
        total_pots += selection.count

    container_summaries: list[ContainerSummary] = []
    total_volume_liters = 0.0
    containers_cost = 0
    has_large_bag_15_plus = False

    for cid, count in container_counts.items():
        container = container_map[cid]
        vol = round(container.volume_liters * count, 2)
        total_volume_liters += vol

        if container.size_inches >= 15 and container.height_inches >= 15:
            has_large_bag_15_plus = True

        unit_price = container.price_inr if request.mode == "scratch" else 0
        line_price = unit_price * count
        containers_cost += line_price

        container_summaries.append(
            ContainerSummary(
                container_id=container.id,
                label=container.label,
                count=count,
                unit_price_inr=unit_price,
                total_price_inr=line_price,
                total_volume_liters=vol,
            )
        )

    soil_mix = calculate_soil_mix(total_volume_liters)

    garden_soil_inr = round(soil_mix.garden_soil_kg * GARDEN_SOIL_INR_PER_KG)
    cocopeat_inr = round(soil_mix.cocopeat_kg * COCOPEAT_INR_PER_KG)
    vermicompost_inr = round(soil_mix.vermicompost_kg * VERMICOMPOST_INR_PER_KG)
    neem_cake_inr = round(soil_mix.neem_cake_g * NEEM_CAKE_INR_PER_G)

    base_total_inr = (
        containers_cost
        + garden_soil_inr
        + cocopeat_inr
        + vermicompost_inr
        + neem_cake_inr
    )

    selected_tier: BudgetTier = request.budget_tier or "starter"
    selected_extras_inr = BUDGET_TIERS[selected_tier][0]

    cost_breakdown = CostBreakdown(
        containers_inr=containers_cost,
        garden_soil_inr=garden_soil_inr,
        cocopeat_inr=cocopeat_inr,
        vermicompost_inr=vermicompost_inr,
        neem_cake_inr=neem_cake_inr,
        tier_extras_inr=selected_extras_inr,
        total_inr=base_total_inr + selected_extras_inr,
    )

    budget_comparison = [
        BudgetTierComparison(
            tier=tier,
            extras_description=LocalizedText(en=desc),
            extras_inr=extras_inr,
            total_inr=base_total_inr + extras_inr,
        )
        for tier, (extras_inr, desc) in BUDGET_TIERS.items()
    ]

    tips = _select_contextual_tips(warning_list, request.mode, has_large_bag_15_plus)

    return PlanResponse(
        mode=request.mode,
        budget_tier=selected_tier,
        total_pots=total_pots,
        containers=container_summaries,
        soil_mix=soil_mix,
        cost_breakdown=cost_breakdown,
        budget_comparison=budget_comparison,
        tips=tips,
    )

