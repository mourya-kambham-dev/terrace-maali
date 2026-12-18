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
