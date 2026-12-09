import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

from app.models.schemas import (
    BagVolumeDetail,
    BasicsCard,
    BudgetTierComparison,
    BuyingSpec,
    Container,
    ContainerSummary,
    CostBreakdown,
    LocalizedText,
    MathBreakdown,
    PlanRequest,
    PlanResponse,
    Plant,
    SoilMixBreakdown,
    SunlightWarning,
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


def get_basics_cards(topic: str | None = None) -> list[BasicsCard]:
    """Return 5-Minute Basics cards, optionally filtered by topic (case-insensitive)."""
    cards = [BasicsCard(**item) for item in _load_json_file("basics_cards.json")]
    if topic is not None:
        normalized = topic.strip().lower()
        if normalized:
            cards = [c for c in cards if c.topic.lower() == normalized]
    return cards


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


def _build_buying_specs(mode: Literal["scratch", "existing_pots"]) -> list[BuyingSpec]:
    """Return concrete nursery and online buying specs to prevent beginner traps."""
    specs: list[BuyingSpec] = []
    if mode == "scratch":
        specs.append(
            BuyingSpec(
                id="hdpe_gsm",
                title=LocalizedText(en="220–260 GSM UV-Stabilized HDPE Bags"),
                detail=LocalizedText(
                    en="Skip thin 120 GSM bags that crack in one summer; insist on stitched handles and side drainage holes."
                ),
            )
        )
    specs.extend(
        [
            BuyingSpec(
                id="washed_cocopeat",
                title=LocalizedText(en="Washed Low-EC Cocopeat Blocks"),
                detail=LocalizedText(
                    en="Buy low-EC washed blocks (5 kg expands to ~60 L) and rinse once before mixing to avoid salt burn."
                ),
            ),
            BuyingSpec(
                id="vermicompost_neem",
                title=LocalizedText(en="Sieved Vermicompost + Cold-Pressed Neem Cake"),
                detail=LocalizedText(
                    en="Look for dark, earthy-smelling compost with zero plastic bits; neem cake prevents root grubs naturally."
                ),
            ),
            BuyingSpec(
                id="skip_chemical_upsells",
                title=LocalizedText(en="Skip Chemical DAP / Urea Upsells"),
                detail=LocalizedText(
                    en="Beginners often get sold synthetic granules that burn container roots; your 30% vermicompost covers early feeding."
                ),
            ),
        ]
    )
    return specs


def _build_sunlight_warnings(
    sunlight_band: Literal["full", "partial", "shade"],
    selected_plants: list[Plant],
) -> list[SunlightWarning]:
    """Generate smart pushback when full-sun crops are picked for partial/shade terraces."""
    if sunlight_band == "full":
        return []

    full_sun_plants = [p for p in selected_plants if p.sun == "full"]
    warnings: list[SunlightWarning] = []
    if full_sun_plants:
        names = ", ".join(p.name.en for p in full_sun_plants)
        warnings.append(
            SunlightWarning(
                id="full_sun_mismatch",
                plant_ids=[p.id for p in full_sun_plants],
                message=LocalizedText(
                    en=(
                        f"{names} need 6+ hours of direct sun to fruit well. On a "
                        f"{'3–5 hr partial-sun' if sunlight_band == 'partial' else '<3 hr shaded'} "
                        "terrace, expect leggy stems and fewer harvests—swap to Spinach, Coriander, Mint, or Fenugreek for reliable yields."
                    )
                ),
            )
        )
    elif sunlight_band == "shade":
        warnings.append(
            SunlightWarning(
                id="deep_shade_note",
                plant_ids=[p.id for p in selected_plants],
                message=LocalizedText(
                    en="With under 3 hours of direct sun, focus on Mint, Coriander, and quick microgreens placed along the brightest parapet edge."
                ),
            )
        )
    return warnings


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
    selected_plant_objs: list[Plant] = []
    total_pots = 0

    for selection in request.plants:
        plant = plant_map.get(selection.plant_id)
        if plant is None:
            raise ValueError(f"Unknown plant_id: {selection.plant_id}")
        cid = selection.container_id or plant.recommended_container_id
        if cid not in container_map:
            raise ValueError(f"Unknown container_id '{cid}' for plant '{plant.id}'")
        selected_plant_objs.append(plant)
        container_counts[cid] = container_counts.get(cid, 0) + selection.count
        total_pots += selection.count

    container_summaries: list[ContainerSummary] = []
    per_bag_volumes: list[BagVolumeDetail] = []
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
        per_bag_volumes.append(
            BagVolumeDetail(
                container_id=container.id,
                label=container.label,
                count=count,
                volume_per_bag_liters=container.volume_liters,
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

    dry_mix_kg = (
        soil_mix.garden_soil_kg
        + soil_mix.cocopeat_kg
        + soil_mix.vermicompost_kg
        + (soil_mix.neem_cake_g / 1000.0)
    )
    water_retention_kg = total_volume_liters * 0.32
    container_dead_weight_kg = total_pots * 0.25
    wet_weight_kg = round(dry_mix_kg + water_retention_kg + container_dead_weight_kg, 1)

    slab_safety_note = LocalizedText(
        en=(
            f"Estimated saturated load is ~{wet_weight_kg} kg across {total_pots} "
            f"{'pot' if total_pots == 1 else 'pots'}. Place bags on brick or drain-cell "
            "risers along parapet walls or structural beams so water drains cleanly without slab dampness."
        )
    )

    math_breakdown = MathBreakdown(
        total_volume_liters=soil_mix.total_volume_liters,
        per_bag_volumes=per_bag_volumes,
        explanation=LocalizedText(
            en=(
                f"{soil_mix.total_volume_liters} L total pot volume is split 40% garden soil "
                f"({soil_mix.garden_soil_kg} kg at 1.25 kg/L), 30% cocopeat ({soil_mix.cocopeat_kg} kg "
                f"dry at 5 kg per 60 L expanded), and 30% vermicompost ({soil_mix.vermicompost_kg} kg "
                f"at 0.65 kg/L) + {soil_mix.neem_cake_g} g neem cake. This cuts saturated roof load "
                "by ~40% compared to 100% red garden soil."
            )
        ),
    )

    buying_specs = _build_buying_specs(request.mode)
    sunlight_warnings = _build_sunlight_warnings(
        request.sunlight_hours_band, selected_plant_objs
    )

    return PlanResponse(
        mode=request.mode,
        budget_tier=selected_tier,
        total_pots=total_pots,
        containers=container_summaries,
        soil_mix=soil_mix,
        cost_breakdown=cost_breakdown,
        budget_comparison=budget_comparison,
        tips=tips,
        wet_weight_kg=wet_weight_kg,
        slab_safety_note=slab_safety_note,
        math_breakdown=math_breakdown,
        buying_specs=buying_specs,
        sunlight_warnings=sunlight_warnings,
    )

