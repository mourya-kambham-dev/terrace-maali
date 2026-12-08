import pytest
from fastapi import HTTPException

from app.main import app
from app.models.schemas import PlanRequest, PlantSelection
from app.routers.calculator import compute_garden_plan
from app.routers.plants import list_plants
from app.services.soil_engine import (
    calculate_plan,
    calculate_soil_mix,
    get_all_containers,
    get_all_plants,
    get_all_warnings,
)


def test_data_loaders_return_expected_catalogs() -> None:
    plants = get_all_plants()
    containers = get_all_containers()
    warnings = get_all_warnings()

    assert len(plants) == 15
    assert all(p.name.en and p.tip.en for p in plants)
    assert {c.id for c in containers} == {"9x9", "12x12", "15x12", "15x15", "18x18"}
    assert len(warnings) >= 4
    assert all(w.title.en and w.message.en for w in warnings)


def test_40_30_30_soil_mix_and_cocopeat_60l_per_5kg_conversion() -> None:
    # For 200 L total volume:
    # 40% garden soil = 80 L * 1.25 kg/L = 100.0 kg
    # 30% cocopeat = 60 L -> 60 L / (60 L / 5 kg) = 5.0 kg dry cocopeat
    # 30% vermicompost = 60 L * 0.65 kg/L = 39.0 kg
    # Neem cake = 200 L * 2.5 g/L = 500.0 g
    mix = calculate_soil_mix(200.0)

    assert mix.total_volume_liters == 200.0
    assert mix.garden_soil_kg == 100.0
    assert mix.cocopeat_kg == 5.0
    assert mix.vermicompost_kg == 39.0
    assert mix.neem_cake_g == 500.0


def test_scratch_vs_existing_pots_cost_difference() -> None:
    selections = [
        PlantSelection(plant_id="tomato", count=2),
        PlantSelection(plant_id="coriander", count=1),
    ]
    scratch_plan = calculate_plan(PlanRequest(mode="scratch", plants=selections))
    existing_plan = calculate_plan(PlanRequest(mode="existing_pots", plants=selections))

    # Soil mix must be identical across modes
    assert scratch_plan.soil_mix == existing_plan.soil_mix
    assert scratch_plan.total_pots == 3
    assert existing_plan.total_pots == 3

    # Scratch includes grow bags (2 * 140 + 1 * 90 = 370 INR); existing_pots has 0 bag cost
    assert scratch_plan.cost_breakdown.containers_inr == 370
    assert existing_plan.cost_breakdown.containers_inr == 0
    assert (
        scratch_plan.cost_breakdown.total_inr - existing_plan.cost_breakdown.total_inr
        == 370
    )

    # Mode-specific tips differ
    scratch_tip_ids = {t.id for t in scratch_plan.tips}
    existing_tip_ids = {t.id for t in existing_plan.tips}
    assert "cheap_hdpe_gsm_trap" in scratch_tip_ids
    assert "existing_pots_drainage_check" in existing_tip_ids


def test_large_bag_15_plus_triggers_dry_twig_bottom_fill_tip() -> None:
    small_only = calculate_plan(
        PlanRequest(
            mode="scratch",
            plants=[
                PlantSelection(plant_id="tomato", count=1),
                PlantSelection(plant_id="coriander", count=1),
            ],
        )
    )
    assert "large_bag_dry_twig_hack" not in {t.id for t in small_only.tips}

    with_15x15 = calculate_plan(
        PlanRequest(
            mode="scratch",
            plants=[PlantSelection(plant_id="brinjal", count=1)],
        )
    )
    assert "large_bag_dry_twig_hack" in {t.id for t in with_15x15.tips}

    with_18x18 = calculate_plan(
        PlanRequest(
            mode="scratch",
            plants=[PlantSelection(plant_id="bottle_gourd", count=1)],
        )
    )
    assert "large_bag_dry_twig_hack" in {t.id for t in with_18x18.tips}


def test_plants_router_query_filters() -> None:
    all_plants = list_plants(sun=None, tag=None, max_bag=None)
    assert len(all_plants) == 15

    full_sun = list_plants(sun="full", tag=None, max_bag=None)
    assert len(full_sun) > 0
    assert all(p.sun == "full" for p in full_sun)

    partial_sun = list_plants(sun="partial", tag=None, max_bag=None)
    assert len(partial_sun) > 0
    assert all(p.sun == "partial" for p in partial_sun)

    tough_plants = list_plants(sun=None, tag="tough", max_bag=None)
    assert len(tough_plants) > 0
    assert all("tough" in p.tags for p in tough_plants)

    small_bag_plants = list_plants(sun=None, tag=None, max_bag=12)
    assert len(small_bag_plants) > 0
    assert all(p.min_bag_size <= 12 for p in small_bag_plants)
    assert "bottle_gourd" not in {p.id for p in small_bag_plants}

    combined = list_plants(sun="partial", tag="tough", max_bag=9)
    assert len(combined) > 0
    assert all(
        p.sun == "partial" and "tough" in p.tags and p.min_bag_size <= 9
        for p in combined
    )


def test_calculator_router_and_routes_registered() -> None:
    route_paths = set(app.openapi()["paths"].keys())
    assert "/api/health" in route_paths
    assert "/api/plants" in route_paths
    assert "/api/calculate-plan" in route_paths

    plan = compute_garden_plan(
        PlanRequest(
            mode="scratch",
            budget_tier="balanced",
            plants=[PlantSelection(plant_id="okra", count=2)],
        )
    )
    assert plan.budget_tier == "balanced"
    assert plan.cost_breakdown.tier_extras_inr == 350
    totals = {c.tier: c.total_inr for c in plan.budget_comparison}
    assert totals["starter"] < totals["balanced"] < totals["full"]

    with pytest.raises(HTTPException) as exc_info:
        compute_garden_plan(
            PlanRequest(
                mode="scratch",
                plants=[PlantSelection(plant_id="nonexistent_plant", count=1)],
            )
        )
    assert exc_info.value.status_code == 404
