import json
import math
import re
import time
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

from app.models.schemas import (
    BagVolumeDetail,
    BasicsCard,
    BudgetTierComparison,
    BuyingSpec,
    CareDiagnoseRequest,
    CareDiagnoseResponse,
    CareStageGuidance,
    CareSymptom,
    CompanionSuggestion,
    Container,
    ContainerSummary,
    ContainerWarning,
    CostBreakdown,
    GrowthStage,
    LocalizedText,
    MathBreakdown,
    PlanAssumptions,
    PlanRequest,
    PlanResponse,
    Plant,
    PostHarvestRecharge,
    PriceBenchmark,
    Season,
    SeasonalGuidance,
    ShoppingPackItem,
    SoilMixBreakdown,
    SunlightWarning,
    TerraceLoadSummary,
    TimelineMilestone,
    WarningTip,
    WorkedExample,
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


CATALOG_CACHE_TTL_SECONDS = 60.0
_catalog_cached_at: float = 0.0


def clear_catalog_cache() -> None:
    """Clear all cached catalog datasets so fresh rows are fetched from Supabase."""
    global _catalog_cached_at
    _load_json_file.cache_clear()
    _cached_plants.cache_clear()
    _cached_containers.cache_clear()
    _cached_warnings.cache_clear()
    _cached_basics_cards.cache_clear()
    _cached_price_benchmarks.cache_clear()
    _cached_worked_examples.cache_clear()
    _catalog_cached_at = 0.0


def _ensure_fresh_catalog_cache() -> None:
    global _catalog_cached_at
    now = time.monotonic()
    if _catalog_cached_at == 0.0:
        _catalog_cached_at = now
    elif now - _catalog_cached_at >= CATALOG_CACHE_TTL_SECONDS:
        clear_catalog_cache()
        _catalog_cached_at = now


@lru_cache(maxsize=8)
def _load_json_file(filename: str) -> list[dict[str, Any]]:
    """Read a catalog dataset directly from Supabase."""
    from sqlmodel import Session, select
    from app.db import get_engine
    from app.models.db_models import CatalogDatasetRecord

    dataset_name = filename.removesuffix(".json")
    with Session(get_engine()) as session:
        row = session.exec(
            select(CatalogDatasetRecord).where(
                CatalogDatasetRecord.dataset_name == dataset_name
            )
        ).first()
        if row is None or not isinstance(row.items, list):
            raise RuntimeError(
                f"Catalog dataset '{dataset_name}' is missing in Supabase."
            )
        return row.items


@lru_cache(maxsize=1)
def _cached_plants() -> tuple[Plant, ...]:
    return tuple(Plant(**item) for item in _load_json_file("plants.json"))


@lru_cache(maxsize=1)
def _cached_containers() -> tuple[Container, ...]:
    return tuple(Container(**item) for item in _load_json_file("containers.json"))


@lru_cache(maxsize=1)
def _cached_warnings() -> tuple[WarningTip, ...]:
    return tuple(WarningTip(**item) for item in _load_json_file("warnings.json"))


@lru_cache(maxsize=1)
def _cached_basics_cards() -> tuple[BasicsCard, ...]:
    return tuple(BasicsCard(**item) for item in _load_json_file("basics_cards.json"))


@lru_cache(maxsize=1)
def _cached_price_benchmarks() -> tuple[PriceBenchmark, ...]:
    return tuple(PriceBenchmark(**item) for item in _load_json_file("price_benchmarks.json"))


def get_all_plants() -> list[Plant]:
    """Return all plants from the catalog."""
    _ensure_fresh_catalog_cache()
    return list(_cached_plants())


def get_all_containers() -> list[Container]:
    """Return all standard Indian HDPE grow-bag sizes."""
    _ensure_fresh_catalog_cache()
    return list(_cached_containers())


def get_all_warnings() -> list[WarningTip]:
    """Return all beginner buying traps and soil tips."""
    _ensure_fresh_catalog_cache()
    return list(_cached_warnings())


def get_basics_cards(topic: str | None = None) -> list[BasicsCard]:
    """Return 5-Minute Basics cards, optionally filtered by topic (case-insensitive)."""
    _ensure_fresh_catalog_cache()
    cards = list(_cached_basics_cards())
    if topic is not None:
        normalized = topic.strip().lower()
        if normalized:
            cards = [c for c in cards if c.topic.lower() == normalized]
    return cards


def get_price_benchmarks() -> list[PriceBenchmark]:
    """Return market price benchmarks and live website verification links."""
    _ensure_fresh_catalog_cache()
    return list(_cached_price_benchmarks())


@lru_cache(maxsize=1)
def _cached_worked_examples() -> tuple[WorkedExample, ...]:
    plants = get_all_plants()
    containers = get_all_containers()
    warnings = get_all_warnings()
    examples: list[WorkedExample] = []

    for item in _load_json_file("worked_examples.json"):
        plan_req = PlanRequest(
            mode=item["mode"],
            budget_tier=item["budget_tier"],
            sunlight_hours_band=item["sunlight_hours_band"],
            plants=item["plants"],
        )
        computed = calculate_plan(
            plan_req,
            plants=plants,
            containers=containers,
            warnings=warnings,
        )
        examples.append(WorkedExample(**item, computed_plan=computed))

    return tuple(examples)


def get_worked_examples() -> list[WorkedExample]:
    """Return curated real-world terrace examples enriched with live PlanResponse math."""
    return list(_cached_worked_examples())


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


HORTICULTURAL_SOURCES = [
    "Container Horticulture Standard: 40-30-30 lightweight container substrate & grow-bag volumes",
    "Urban Terrace IPM Guidelines: Container vegetable spacing, neem-based pest care & heat stress mitigation",
    "UV-Stabilized HDPE Spec: 220–260 GSM woven bags & low-EC washed cocopeat (5 kg ≈ 60 L expanded)",
]


def _check_container_fit(
    plant: Plant,
    container: Container,
) -> ContainerWarning | None:
    """Return an honest pushback if the chosen container is smaller than plant.min_bag_size."""
    if container.size_inches >= plant.min_bag_size:
        return None
    return ContainerWarning(
        id=f"small_pot_{plant.id}_{container.id}",
        plant_id=plant.id,
        chosen_container_id=container.id,
        recommended_container_id=plant.recommended_container_id,
        message=LocalizedText(
            en=(
                f"{plant.name.en} needs at least a {plant.min_bag_size}\" bag "
                f"(recommended {plant.recommended_container_id.replace('x', '×')}). "
                f"In a smaller {container.label.en}, roots become root-bound early, soil dries out twice as fast, and yields drop sharply."
            )
        ),
    )


def get_all_care_symptoms() -> list[CareSymptom]:
    """Return all verifiable mid-garden symptom guides."""
    return [CareSymptom(**item) for item in _load_json_file("care_guides.json")]


def _build_stage_guidance(plant: Plant, stage: GrowthStage) -> CareStageGuidance:
    """Return concrete, check-based care rules tailored to plant type and growth stage."""
    is_fruiting = "fruiting" in plant.tags or "climber" in plant.tags
    is_leafy = "leafy" in plant.tags or "herb" in plant.tags
    is_root = "root" in plant.tags

    if stage == "seedling":
        return CareStageGuidance(
            stage="seedling",
            watering_rule=(
                "Keep the top 1 inch evenly damp with a gentle rose-can or spray bottle—never pour a heavy mug stream that uproots baby stems."
            ),
            feeding_rule=(
                "Do not add extra fertilizer or DAP/urea yet. Your 30% vermicompost base feeds seedlings safely for the first 21 days."
            ),
            watchout=(
                "Keep nursery saplings in partial shade for 5–7 days before full terrace sun; thin crowded seed sprouts early with scissors."
            ),
        )

    if stage == "vegetative":
        return CareStageGuidance(
            stage="vegetative",
            watering_rule=(
                "Use the 2-inch knuckle check at 6–9 AM: water thoroughly until a few drops trickle out bottom holes only if soil feels dry at your middle knuckle."
            ),
            feeding_rule=(
                "Top-dress 1–2 handfuls of sieved vermicompost + 1 tsp neem cake per pot every 15 days and lightly fork into the top inch."
            ),
            watchout=(
                "Flip 3–4 young leaves every Sunday morning to catch aphids or whiteflies early before leaves curl."
                if not is_root
                else "Keep the top mix loose around shoulders so developing roots stay straight without forking."
            ),
        )

    if stage == "flowering":
        return CareStageGuidance(
            stage="flowering",
            watering_rule=(
                "Keep moisture steady (wrung-out sponge feel) in the morning; wild wet-dry swings cause flower buds to drop."
            ),
            feeding_rule=(
                "Switch to bloom support: 2 handfuls vermicompost + 1 tbsp wood ash or dried banana-peel compost every 15 days. Avoid excess nitrogen."
                if is_fruiting
                else "Pinch flower spikes (manjari/bolting stalks) on herbs & greens unless saving seed, to keep leaves tender."
            ),
            watchout=(
                "Avoid spraying neem oil directly onto open flowers in the morning; tap flower clusters gently at 9–11 AM to help pollination."
                if is_fruiting
                else "Harvest outer leaves regularly if warm afternoons trigger early bolting."
            ),
        )

    # fruiting
    return CareStageGuidance(
        stage="fruiting",
        watering_rule=(
            "Water deeply every morning at the stem base (and check at 5 PM in 40°C+ peak summer); mulch the top inch with dry leaves to keep surface roots cool."
        ),
        feeding_rule=(
            "Feed every 12–15 days with 2 handfuls vermicompost (or diluted liquid seaweed 3 ml/L) to sustain heavy fruit load."
            if is_fruiting or not is_leafy
            else "Harvest outer leaves/stems cleanly and add 1 handful vermicompost after every 2–3 harvests."
        ),
        watchout=(
            "Stake heavy fruiting branches early and harvest pods/fruits on time so the plant keeps producing new flushes."
            if is_fruiting
            else "Never cut more than one-third of a perennial herb at once so regrowth stays vigorous."
        ),
    )


def _build_seasonal_guidance(season: Season) -> SeasonalGuidance:
    """Return concrete terrace adjustments for Indian summer, monsoon, or winter."""
    if season == "monsoon":
        return SeasonalGuidance(
            season="monsoon",
            headline="Monsoon drainage & root-rot guard",
            watering_adjustment="Skip morning watering whenever rain soaked pots overnight; always run the 2-inch knuckle check first.",
            shielding_or_drainage="Elevate every grow bag on 2-inch bricks or drain-cell mats and clear side holes weekly so rainwater never pools.",
            crop_note="Add 1 tsp extra neem cake per pot before heavy rains and pause liquid feeds during continuous downpours.",
        )
    if season == "winter":
        return SeasonalGuidance(
            season="winter",
            headline="Winter cool-weather & mildew care",
            watering_adjustment="Cut watering frequency by ~40% (every 2–3 days after knuckle check) because evaporation drops sharply.",
            shielding_or_drainage="Place pots in the sunniest south/west corner and water at the stem base before 10 AM so leaves dry before dusk.",
            crop_note="Peak season for Spinach, Fenugreek, Coriander, Radish, and Tomato; watch lower leaves for white powdery mildew.",
        )
    return SeasonalGuidance(
        season="summer",
        headline="Summer heat-shield & mulch routine (35–44°C)",
        watering_adjustment="Water deeply at 6:30 AM and do a quick 5 PM wilt check; never drench hot soil at midday.",
        shielding_or_drainage="Mulch the top 1 inch with dry leaves or cocopeat and use a 30–50% shade net between 12 PM and 4 PM.",
        crop_note="Cluster black HDPE bags together so pots shade each other's sides and keep root zones cool.",
    )


def _build_post_harvest_recharge() -> PostHarvestRecharge:
    """Return the post-harvest soil solarization, recharge, and rotation loop."""
    return PostHarvestRecharge(
        headline="Post-harvest soil recharge & crop rotation (Day 75+)",
        steps=[
            "Cut spent annuals (Tomato, Okra, Brinjal) at soil level once fruiting slows; pull thick woody roots.",
            "Spread the used 40-30-30 mix on a mat in bright sun for 2–3 days to reset fungus gnats and dampness.",
            "Blend in 20% fresh vermicompost + 1–2 tbsp neem cake + 1 handful cocopeat per bag, then rotate to a different crop family (e.g., Fruiting → Leafy Greens).",
        ],
        reuse_note="A well-aerated 40-30-30 mix can be recharged and reused for 3–4+ growing cycles instead of buying new soil.",
    )


def diagnose_plant_care(
    request: CareDiagnoseRequest,
    plants: list[Plant] | None = None,
    containers: list[Container] | None = None,
    symptoms: list[CareSymptom] | None = None,
) -> CareDiagnoseResponse:
    """Return stage-based care, honest pot/sun mismatch checks, and verifiable symptom diagnosis."""
    plant_map = {p.id: p for p in (plants if plants is not None else get_all_plants())}
    container_map = {
        c.id: c for c in (containers if containers is not None else get_all_containers())
    }
    symptom_map = {
        s.id: s for s in (symptoms if symptoms is not None else get_all_care_symptoms())
    }

    plant = plant_map.get(request.plant_id)
    if plant is None:
        raise ValueError(f"Unknown plant_id: {request.plant_id}")

    pot_check: ContainerWarning | None = None
    if request.container_id is not None:
        chosen = container_map.get(request.container_id)
        if chosen is None:
            raise ValueError(f"Unknown container_id: {request.container_id}")
        pot_check = _check_container_fit(plant, chosen)

    sunlight_warnings = _build_sunlight_warnings(request.sunlight_hours_band, [plant])
    sunlight_check = sunlight_warnings[0] if sunlight_warnings else None

    matched_symptom: CareSymptom | None = None
    if request.symptom_id is not None:
        matched_symptom = symptom_map.get(request.symptom_id)
        if matched_symptom is None:
            raise ValueError(f"Unknown symptom_id: {request.symptom_id}")

    stage_guidance = _build_stage_guidance(plant, request.stage)

    return CareDiagnoseResponse(
        plant=plant,
        stage_guidance=stage_guidance,
        pot_check=pot_check,
        sunlight_check=sunlight_check,
        matched_symptom=matched_symptom,
        plant_specific_tip=plant.tip,
        verification_note=(
            "Always verify soil moisture at 2-inch knuckle depth and inspect leaf undersides before watering or spraying—never follow a blind calendar."
        ),
        seasonal_guidance=_build_seasonal_guidance(request.season),
    )


_COMPANION_BENEFITS: dict[str, str] = {
    "marigold": "Deters aphids, whiteflies, and root nematodes while attracting pollinators.",
    "tulsi": "Strong aroma masks fruiting crops from fruit flies and mosquitoes.",
    "holy basil": "Strong aroma masks fruiting crops from fruit flies and mosquitoes.",
    "coriander": "Attracts hoverflies and beneficial wasps that eat soft-bodied pests.",
    "mint": "Repels ants and flea beetles when kept in a separate pot nearby.",
    "spinach": "Low leafy canopy shades soil and suppresses weeds around taller crops.",
    "radish": "Breaks up top-layer soil and matures fast before larger crops spread.",
    "lemongrass": "Citronella scent helps deter mosquitoes and flying terrace pests.",
}


def _build_terrace_load(
    container_counts: dict[str, int],
    container_map: dict[str, Container],
    wet_weight_kg: float,
) -> TerraceLoadSummary:
    """Compute estimated terrace footprint (sq ft) and structural wet-load safety."""
    footprint_sqft = 0.0
    for cid, count in container_counts.items():
        container = container_map[cid]
        # Add 2 inches clearance around each bag for airflow & drainage access
        side_inches = container.size_inches + 2
        footprint_sqft += ((side_inches * side_inches) / 144.0) * count

    footprint_sqft = round(max(footprint_sqft, 0.5), 1)
    load_kg_per_sqft = round(wet_weight_kg / footprint_sqft, 1)

    if load_kg_per_sqft < 18.0:
        safety_level: Literal["light", "moderate", "heavy"] = "light"
        advisory = (
            f"Light load (~{load_kg_per_sqft} kg/sq ft across ~{footprint_sqft} sq ft). "
            "Safe for standard RCC terraces and reinforced balconies."
        )
    elif load_kg_per_sqft <= 28.0:
        safety_level = "moderate"
        advisory = (
            f"Moderate load (~{load_kg_per_sqft} kg/sq ft across ~{footprint_sqft} sq ft). "
            "Space larger bags along load-bearing beams or parapet walls."
        )
    else:
        safety_level = "heavy"
        advisory = (
            f"Heavy localized load (~{load_kg_per_sqft} kg/sq ft across ~{footprint_sqft} sq ft). "
            "Place 15\"+ bags directly over structural beams/parapet walls, not cantilevered balconies."
        )

    return TerraceLoadSummary(
        total_footprint_sqft=footprint_sqft,
        wet_weight_kg=wet_weight_kg,
        load_kg_per_sqft=load_kg_per_sqft,
        safety_level=safety_level,
        advisory=LocalizedText(en=advisory),
    )


def _pack_round(needed: float, pack_size: float, unit: str, item_name: str) -> ShoppingPackItem:
    """Round a raw quantity up to standard Indian retail pack sizes."""
    packs = max(1, math.ceil(needed / pack_size))
    bought = round(packs * pack_size, 2)
    leftover = round(bought - needed, 2)
    needed_fmt = f"{round(needed, 1):g} {unit}"
    pack_fmt = f"{pack_size:g} {unit}"
    bought_fmt = f"{bought:g} {unit}"
    leftover_note = (
        "Exact match"
        if leftover <= 0.05
        else f"~{leftover:g} {unit} extra for future top-ups"
    )
    return ShoppingPackItem(
        item=item_name,
        needed_label=needed_fmt,
        pack_size_label=pack_fmt,
        packs_to_buy=packs,
        total_bought_label=bought_fmt,
        leftover_note=leftover_note,
    )


def _build_shopping_list(soil_mix: SoilMixBreakdown) -> list[ShoppingPackItem]:
    """Consolidate raw soil mix weights into buyable Indian market pack counts."""
    soil_pack = 5.0 if soil_mix.garden_soil_kg <= 5.0 else 10.0
    coco_pack = 1.0 if soil_mix.cocopeat_kg <= 2.0 else 5.0
    compost_pack = 5.0
    neem_pack = 500.0 if soil_mix.neem_cake_g < 1000.0 else 1000.0

    return [
        _pack_round(soil_mix.garden_soil_kg, soil_pack, "kg", "Garden soil"),
        _pack_round(soil_mix.cocopeat_kg, coco_pack, "kg", "Cocopeat dry block"),
        _pack_round(soil_mix.vermicompost_kg, compost_pack, "kg", "Vermicompost"),
        _pack_round(soil_mix.neem_cake_g, neem_pack, "g", "Neem cake powder"),
    ]


def _build_companion_suggestions(
    selected_plant_objs: list[Plant],
    all_plants: list[Plant],
) -> list[CompanionSuggestion]:
    """Identify active companion pairs and recommend missing high-value companions."""
    selected_ids = {p.id for p in selected_plant_objs}
    name_to_plant = {p.name.en.lower(): p for p in all_plants}
    # Handle common short aliases in plants.json companions list
    alias_to_id = {
        "holy basil": "tulsi",
        "tulsi": "tulsi",
        "green chilli": "chilli",
        "eggplant (brinjal)": "brinjal",
        "brinjal": "brinjal",
    }

    grouped: dict[str, dict[str, Any]] = {}
    for plant in selected_plant_objs:
        for comp_name in plant.companions:
            key = comp_name.strip().lower()
            matched_plant = name_to_plant.get(key)
            comp_id = matched_plant.id if matched_plant else alias_to_id.get(key)
            if comp_id and comp_id in selected_ids and comp_id == plant.id:
                continue

            entry = grouped.setdefault(
                key,
                {
                    "name": matched_plant.name.en if matched_plant else comp_name,
                    "plant_id": comp_id,
                    "status": "already_paired" if (comp_id and comp_id in selected_ids) else "recommended",
                    "pairs_with": [],
                },
            )
            if plant.name.en not in entry["pairs_with"]:
                entry["pairs_with"].append(plant.name.en)

    suggestions: list[CompanionSuggestion] = []
    for key, info in grouped.items():
        benefit = _COMPANION_BENEFITS.get(
            key,
            f"Supports {', '.join(info['pairs_with'])} with better pest balance and microclimate.",
        )
        suggestions.append(
            CompanionSuggestion(
                companion_name=info["name"],
                companion_plant_id=info["plant_id"],
                status=info["status"],
                pairs_with=info["pairs_with"],
                benefit=benefit,
            )
        )

    # Show active pairs first, then top recommendations (cap at 5 total)
    suggestions.sort(key=lambda s: (0 if s.status == "already_paired" else 1, -len(s.pairs_with)))
    return suggestions[:5]


def _parse_harvest_days(raw: str | None) -> tuple[int, int] | None:
    if not raw:
        return None
    nums = [int(n) for n in re.findall(r"\d+", raw)]
    if not nums:
        return None
    return (min(nums), max(nums))


def _build_care_timeline(
    selected_plant_objs: list[Plant],
    season: Season,
) -> list[TimelineMilestone]:
    """Generate a week-by-week care and harvest timeline for the selected crops."""
    harvest_ranges = [
        r for r in (_parse_harvest_days(p.days_to_harvest) for p in selected_plant_objs) if r
    ]
    min_days = min((r[0] for r in harvest_ranges), default=30)
    max_days = max((r[1] for r in harvest_ranges), default=70)
    min_weeks = max(3, math.floor(min_days / 7))
    max_weeks = max(min_weeks + 1, math.ceil(max_days / 7))

    season_prep = {
        "summer": "Soak cocopeat thoroughly and position pots where afternoon shade (2–4 PM) is easy to add.",
        "monsoon": "Elevate every grow bag on brick/drain-cell risers so heavy rain never waterlogs roots.",
        "winter": "Place bags in the brightest south/west terrace spot for maximum winter sun.",
    }[season]

    fast_crops = [
        p.name.en
        for p in selected_plant_objs
        if (r := _parse_harvest_days(p.days_to_harvest)) and r[1] <= 40
    ]
    fruiting_crops = [
        p.name.en
        for p in selected_plant_objs
        if (r := _parse_harvest_days(p.days_to_harvest)) and r[1] > 40
    ]

    week4_tasks = [
        "Apply 1 handful of vermicompost + 1 tsp neem cake per bag as a mid-cycle top-dress.",
        "Spray diluted cold-pressed neem oil (3 ml/L) at dusk once every 10–14 days for pest prevention.",
    ]
    if fruiting_crops:
        week4_tasks.append(
            f"Add bamboo/coir stakes for {', '.join(fruiting_crops[:3])} before flowering/fruiting weight builds."
        )

    harvest_tasks = [
        f"Harvest window spans ~{min_days}–{max_days} days across your selected crops.",
    ]
    if fast_crops:
        harvest_tasks.append(
            f"Quick greens ({', '.join(fast_crops[:3])}) are ready first—cut outer leaves or harvest in batches."
        )
    harvest_tasks.append(
        "After final harvest, solarize and recharge the soil mix with 20% fresh vermicompost before replanting."
    )

    return [
        TimelineMilestone(
            window="Week 1",
            title="Prep mix, hydrate cocopeat & sow/transplant",
            tasks=[
                "Hydrate cocopeat, mix 40-30-30 soil + neem cake, and fill bags leaving 1.5 inches from rim.",
                season_prep,
                "Water gently until slight runoff appears; keep newly sown seeds/saplings out of harsh midday sun for 3 days.",
            ],
        ),
        TimelineMilestone(
            window="Week 2–3",
            title="Root establishment & first moisture check",
            tasks=[
                "Check top 1 inch of soil with your finger before watering—water only when the top layer feels dry.",
                "Thin crowded seedlings so only the strongest 1–2 stems remain per pot.",
            ],
        ),
        TimelineMilestone(
            window="Week 4–6",
            title="Active growth, staking & pest shield",
            tasks=week4_tasks,
        ),
        TimelineMilestone(
            window=f"Week {min_weeks}–{max_weeks}",
            title="Harvest window & soil recharge",
            tasks=harvest_tasks,
        ),
    ]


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
    seen_plant_ids: set[str] = set()
    container_warnings: list[ContainerWarning] = []
    seen_container_warnings: set[str] = set()
    total_pots = 0

    for selection in request.plants:
        plant = plant_map.get(selection.plant_id)
        if plant is None:
            raise ValueError(f"Unknown plant_id: {selection.plant_id}")
        cid = selection.container_id or plant.recommended_container_id
        if cid not in container_map:
            raise ValueError(f"Unknown container_id '{cid}' for plant '{plant.id}'")
        chosen_container = container_map[cid]
        c_warn = _check_container_fit(plant, chosen_container)
        if c_warn is not None and c_warn.id not in seen_container_warnings:
            seen_container_warnings.add(c_warn.id)
            container_warnings.append(c_warn)
        if plant.id not in seen_plant_ids:
            seen_plant_ids.add(plant.id)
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

    overrides = request.unit_costs
    soil_rate = (
        overrides.garden_soil_inr_per_kg
        if overrides and overrides.garden_soil_inr_per_kg is not None
        else GARDEN_SOIL_INR_PER_KG
    )
    cocopeat_rate = (
        overrides.cocopeat_inr_per_kg
        if overrides and overrides.cocopeat_inr_per_kg is not None
        else COCOPEAT_INR_PER_KG
    )
    compost_rate = (
        overrides.vermicompost_inr_per_kg
        if overrides and overrides.vermicompost_inr_per_kg is not None
        else VERMICOMPOST_INR_PER_KG
    )
    neem_rate = (
        overrides.neem_cake_inr_per_g
        if overrides and overrides.neem_cake_inr_per_g is not None
        else NEEM_CAKE_INR_PER_G
    )

    garden_soil_inr = round(soil_mix.garden_soil_kg * soil_rate)
    cocopeat_inr = round(soil_mix.cocopeat_kg * cocopeat_rate)
    vermicompost_inr = round(soil_mix.vermicompost_kg * compost_rate)
    neem_cake_inr = round(soil_mix.neem_cake_g * neem_rate)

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
    terrace_load = _build_terrace_load(container_counts, container_map, wet_weight_kg)
    shopping_list = _build_shopping_list(soil_mix)
    companion_suggestions = _build_companion_suggestions(
        selected_plant_objs, list(plant_map.values())
    )
    care_timeline = _build_care_timeline(selected_plant_objs, request.season)
    assumptions = PlanAssumptions(
        garden_soil_inr_per_kg=soil_rate,
        cocopeat_inr_per_kg=cocopeat_rate,
        vermicompost_inr_per_kg=compost_rate,
        neem_cake_inr_per_g=neem_rate,
        soil_density_kg_per_l=GARDEN_SOIL_KG_PER_LITER,
        cocopeat_expanded_l_per_5kg=60.0,
        vermicompost_density_kg_per_l=VERMICOMPOST_KG_PER_LITER,
        sources=HORTICULTURAL_SOURCES,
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
        terrace_load=terrace_load,
        shopping_list=shopping_list,
        companion_suggestions=companion_suggestions,
        care_timeline=care_timeline,
        math_breakdown=math_breakdown,
        buying_specs=buying_specs,
        sunlight_warnings=sunlight_warnings,
        container_warnings=container_warnings,
        assumptions=assumptions,
        seasonal_guidance=_build_seasonal_guidance(request.season),
        post_harvest_recharge=_build_post_harvest_recharge(),
    )

