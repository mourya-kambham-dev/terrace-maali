import pytest
from fastapi import HTTPException

from app.main import app
from app.models.schemas import (
    CareDiagnoseRequest,
    PlanRequest,
    PlantSelection,
    UnitCostOverrides,
)
from app.routers.calculator import compute_garden_plan
from app.routers.plants import list_basics, list_plants
from app.services.soil_engine import (
    calculate_plan,
    calculate_soil_mix,
    diagnose_plant_care,
    get_all_care_symptoms,
    get_all_containers,
    get_all_plants,
    get_all_warnings,
    get_basics_cards,
    get_price_benchmarks,
    get_worked_examples,
)


def test_data_loaders_return_expected_catalogs() -> None:
    plants = get_all_plants()
    containers = get_all_containers()
    warnings = get_all_warnings()

    assert len(plants) == 25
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
    assert len(all_plants) == 25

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


def test_trust_fields_wet_weight_math_and_buying_specs() -> None:
    plan = calculate_plan(
        PlanRequest(
            mode="scratch",
            plants=[
                PlantSelection(plant_id="tomato", count=2),
                PlantSelection(plant_id="coriander", count=1),
            ],
        )
    )
    assert plan.wet_weight_kg > 0
    assert "risers" in plan.slab_safety_note.en.lower()
    assert plan.math_breakdown.total_volume_liters == plan.soil_mix.total_volume_liters
    assert len(plan.math_breakdown.per_bag_volumes) == 2
    assert "40%" in plan.math_breakdown.explanation.en

    spec_ids = {s.id for s in plan.buying_specs}
    assert "hdpe_gsm" in spec_ids
    assert "washed_cocopeat" in spec_ids
    assert "skip_chemical_upsells" in spec_ids
    assert plan.sunlight_warnings == []


def test_sunlight_warnings_pushback_for_partial_and_shade() -> None:
    partial_with_full_sun = calculate_plan(
        PlanRequest(
            mode="scratch",
            sunlight_hours_band="partial",
            plants=[
                PlantSelection(plant_id="tomato", count=1),
                PlantSelection(plant_id="spinach", count=1),
            ],
        )
    )
    assert len(partial_with_full_sun.sunlight_warnings) == 1
    assert partial_with_full_sun.sunlight_warnings[0].plant_ids == ["tomato"]
    assert "spinach" in partial_with_full_sun.sunlight_warnings[0].message.en.lower()

    shade_with_leafy = calculate_plan(
        PlanRequest(
            mode="existing_pots",
            sunlight_hours_band="shade",
            plants=[PlantSelection(plant_id="mint", count=2)],
        )
    )
    assert len(shade_with_leafy.sunlight_warnings) == 1
    assert shade_with_leafy.sunlight_warnings[0].id == "deep_shade_note"


def test_basics_cards_loader_and_topic_filter() -> None:
    all_res = list_basics(topic=None)
    assert all_res.total == 18
    assert len(all_res.cards) == 18
    assert all(
        c.title.en and c.summary.en and c.action_tip.en and c.read_time_sec > 0
        for c in all_res.cards
    )

    soil_res = list_basics(topic="SOIL")
    assert soil_res.total > 0
    assert all(c.topic == "soil" for c in soil_res.cards)

    direct_soil = get_basics_cards(topic="soil")
    assert len(direct_soil) == soil_res.total


def test_container_warnings_and_unit_cost_overrides() -> None:
    plan = calculate_plan(
        PlanRequest(
            mode="existing_pots",
            plants=[PlantSelection(plant_id="brinjal", count=1, container_id="9x9")],
            unit_costs=UnitCostOverrides(garden_soil_inr_per_kg=20.0),
        )
    )
    assert len(plan.container_warnings) == 1
    assert plan.container_warnings[0].plant_id == "brinjal"
    assert plan.container_warnings[0].chosen_container_id == "9x9"
    assert plan.container_warnings[0].recommended_container_id == "15x15"
    assert plan.assumptions.garden_soil_inr_per_kg == 20.0
    assert len(plan.assumptions.sources) >= 2
    assert plan.cost_breakdown.garden_soil_inr == round(plan.soil_mix.garden_soil_kg * 20.0)


def test_care_symptoms_and_diagnose_engine() -> None:
    symptoms = get_all_care_symptoms()
    assert len(symptoms) >= 7
    assert all(
        s.five_sec_check.en and s.immediate_fix_steps and s.what_not_to_do.en and s.source_basis
        for s in symptoms
    )

    diagnosis = diagnose_plant_care(
        CareDiagnoseRequest(
            plant_id="tomato",
            stage="flowering",
            container_id="9x9",
            sunlight_hours_band="partial",
            symptom_id="flower_drop",
        )
    )
    assert diagnosis.plant.id == "tomato"
    assert diagnosis.stage_guidance.stage == "flowering"
    assert diagnosis.pot_check is not None
    assert diagnosis.pot_check.recommended_container_id == "12x12"
    assert diagnosis.sunlight_check is not None
    assert diagnosis.matched_symptom is not None
    assert diagnosis.matched_symptom.id == "flower_drop"
    assert "knuckle" in diagnosis.verification_note.lower()


def test_duplicate_plant_ids_deduplicated_in_sunlight_warnings() -> None:
    plan = calculate_plan(
        PlanRequest(
            mode="scratch",
            sunlight_hours_band="partial",
            plants=[
                PlantSelection(plant_id="tomato", count=1),
                PlantSelection(plant_id="tomato", count=2, container_id="15x15"),
            ],
        )
    )
    assert plan.total_pots == 3
    assert len(plan.sunlight_warnings) == 1
    assert plan.sunlight_warnings[0].plant_ids == ["tomato"]
    assert plan.sunlight_warnings[0].message.en.count("Tomato") == 1


def test_unit_cost_overrides_accept_global_currency_rates_above_200() -> None:
    plan = calculate_plan(
        PlanRequest(
            mode="existing_pots",
            plants=[PlantSelection(plant_id="tomato", count=1)],
            unit_costs=UnitCostOverrides(
                garden_soil_inr_per_kg=250.0,
                vermicompost_inr_per_kg=400.0,
            ),
        )
    )
    assert plan.assumptions.garden_soil_inr_per_kg == 250.0
    assert plan.assumptions.vermicompost_inr_per_kg == 400.0


def test_price_benchmarks_cover_containers_materials_and_tools() -> None:
    benchmarks = get_price_benchmarks()
    ids = {b.id for b in benchmarks}
    assert {"hdpe_9x9", "hdpe_12x12", "hdpe_15x12", "hdpe_15x15", "hdpe_18x18"} <= ids
    assert {"garden_soil", "cocopeat", "vermicompost", "neem_cake", "starter_tools", "premixed_soil"} <= ids
    for item in benchmarks:
        low, high = item.typical_range_inr
        assert low <= item.assumed_inr <= high
        assert len(item.check_links) >= 2
        assert all(link.url.startswith("https://") for link in item.check_links)


def test_worked_examples_match_live_calculation_engine() -> None:
    examples = get_worked_examples()
    assert len(examples) >= 3
    for example in examples:
        expected = calculate_plan(
            PlanRequest(
                mode=example.mode,
                budget_tier=example.budget_tier,
                sunlight_hours_band=example.sunlight_hours_band,
                plants=example.plants,
            )
        )
        assert example.computed_plan == expected
        assert len(example.timeline) >= 3
        assert example.hiccup_and_fix.issue and example.hiccup_and_fix.resolution
        assert example.premixed_benchmark_inr > example.computed_plan.cost_breakdown.total_inr


def test_seasonal_guidance_and_post_harvest_recharge() -> None:
    monsoon_plan = calculate_plan(
        PlanRequest(
            mode="scratch",
            season="monsoon",
            plants=[PlantSelection(plant_id="tomato", count=1)],
        )
    )
    assert monsoon_plan.seasonal_guidance is not None
    assert monsoon_plan.seasonal_guidance.season == "monsoon"
    assert "drain" in monsoon_plan.seasonal_guidance.shielding_or_drainage.lower()
    assert monsoon_plan.post_harvest_recharge is not None
    assert len(monsoon_plan.post_harvest_recharge.steps) == 3

    winter_care = diagnose_plant_care(
        CareDiagnoseRequest(plant_id="spinach", stage="vegetative", season="winter")
    )
    assert winter_care.seasonal_guidance is not None
    assert winter_care.seasonal_guidance.season == "winter"


def test_plants_season_and_difficulty_filters() -> None:
    summer_plants = list_plants(sun=None, tag=None, max_bag=None, season="summer", difficulty=None)
    summer_ids = {p.id for p in summer_plants}
    assert "okra" in summer_ids
    assert "spinach" not in summer_ids

    moderate_plants = list_plants(sun=None, tag=None, max_bag=None, season=None, difficulty="Moderate")
    assert [p.id for p in moderate_plants] == [
        "bottle_gourd",
        "bitter_gourd",
        "carrot",
        "strawberry",
    ]


def test_terrace_load_shopping_list_companions_and_timeline() -> None:
    plan = calculate_plan(
        PlanRequest(
            mode="scratch",
            season="winter",
            plants=[
                PlantSelection(plant_id="tomato", count=2),
                PlantSelection(plant_id="marigold", count=1),
            ],
        )
    )
    assert plan.terrace_load.total_footprint_sqft > 0
    assert plan.terrace_load.wet_weight_kg == plan.wet_weight_kg
    assert plan.terrace_load.load_kg_per_sqft > 0
    assert plan.terrace_load.safety_level in {"light", "moderate", "heavy"}

    assert len(plan.shopping_list) == 4
    assert all(item.packs_to_buy >= 1 for item in plan.shopping_list)

    statuses = {s.companion_plant_id: s.status for s in plan.companion_suggestions}
    assert statuses.get("marigold") == "already_paired"
    assert statuses.get("tulsi") == "recommended"

    assert len(plan.care_timeline) == 4
    assert plan.care_timeline[0].window == "Week 1"
    assert "Harvest" in plan.care_timeline[-1].title




