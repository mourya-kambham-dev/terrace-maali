from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_list_cities():
    res = client.get("/api/intelligence/cities")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 7
    ids = {c["id"] for c in data}
    assert {"bengaluru", "delhi", "mumbai", "chennai"}.issubset(ids)


def test_climate_advice_mumbai_monsoon():
    res = client.post(
        "/api/intelligence/climate-advice",
        json={"city": "mumbai", "season": "monsoon", "plant_ids": ["tomato", "coriander"]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["alert_mode"] == "monsoon_shield"
    assert "cocopeat" in data["soil_mix_tweak"].lower()
    assert len(data["crop_alerts"]) == 2


def test_climate_advice_delhi_summer_heatwave():
    res = client.post(
        "/api/intelligence/climate-advice",
        json={"city": "delhi", "season": "summer", "plant_ids": ["coriander", "chilli"]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["alert_mode"] == "heatwave_alert"
    assert any(a["status"] == "avoid" for a in data["crop_alerts"])


def test_optimize_plan_fits_budget_and_area():
    res = client.post(
        "/api/intelligence/optimize-plan",
        json={
            "budget_inr": 1800,
            "area_sqft": 24,
            "weekly_minutes": 30,
            "sunlight_hours_band": "full",
            "season": "winter",
            "city": "bengaluru",
            "goal": "quick_harvest",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert len(data["picks"]) >= 2
    assert data["estimated_total_inr"] <= 1800
    assert data["total_footprint_sqft"] <= 24
    assert data["first_harvest_days"] > 0


def test_optimize_plan_prioritizes_preferred_plants_and_max_bags():
    res = client.post(
        "/api/intelligence/optimize-plan",
        json={
            "budget_inr": 2500,
            "area_sqft": 96,
            "weekly_minutes": 20,
            "sunlight_hours_band": "partial",
            "season": "summer",
            "city": "bengaluru",
            "goal": "quick_harvest",
            "preferred_plant_ids": ["tomato", "mint"],
            "max_bags": 3,
        },
    )
    assert res.status_code == 200
    data = res.json()
    pick_ids = {p["plant_id"] for p in data["picks"]}
    assert {"tomato", "mint"}.issubset(pick_ids)
    assert sum(p["count"] for p in data["picks"]) <= 3


def test_optimize_plan_prioritizes_preferred_tags():
    res = client.post(
        "/api/intelligence/optimize-plan",
        json={
            "budget_inr": 1500,
            "area_sqft": 96,
            "weekly_minutes": 30,
            "sunlight_hours_band": "full",
            "season": "winter",
            "city": "bengaluru",
            "goal": "max_variety",
            "preferred_tags": ["herb"],
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert any("herb" in p["reason"] for p in data["picks"])


def test_location_context_regional_seasons_and_coords():
    # Chennai has northeast monsoon in Nov
    res_chennai = client.get("/api/intelligence/location-context?city=chennai&month=11")
    assert res_chennai.status_code == 200
    assert res_chennai.json()["season"] == "monsoon"

    # Delhi is still peak summer in June
    res_delhi = client.get("/api/intelligence/location-context?city=delhi&month=6")
    assert res_delhi.status_code == 200
    assert res_delhi.json()["season"] == "summer"

    # Coordinates near Mumbai resolve to mumbai + monsoon in July
    res_coords = client.get("/api/intelligence/location-context?lat=19.07&lon=72.87&month=7")
    assert res_coords.status_code == 200
    data = res_coords.json()
    assert data["city"] == "mumbai"
    assert data["detected_from_coords"] is True
    assert data["season"] == "monsoon"
