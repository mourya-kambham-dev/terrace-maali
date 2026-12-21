from fastapi.testclient import TestClient

from app.main import app
from app.routers import auth as auth_router

client = TestClient(app)


def test_http_health_and_cors_headers() -> None:
    res = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}
    assert res.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_http_plants_and_containers_endpoints() -> None:
    plants_res = client.get("/api/plants?sun=partial&max_bag=12")
    assert plants_res.status_code == 200
    plants = plants_res.json()
    assert len(plants) > 0
    assert all(p["sun"] == "partial" and p["min_bag_size"] <= 12 for p in plants)

    containers_res = client.get("/api/containers")
    assert containers_res.status_code == 200
    containers = containers_res.json()
    assert [c["id"] for c in containers] == ["9x9", "12x12", "15x12", "15x15", "18x18"]

    basics_res = client.get("/api/basics?topic=soil")
    assert basics_res.status_code == 200
    basics = basics_res.json()
    assert basics["total"] == len(basics["cards"]) > 0
    assert all(c["topic"] == "soil" for c in basics["cards"])


def test_http_calculate_plan_validation_and_container_override() -> None:
    # Empty plants list should trigger Pydantic 422 validation
    invalid_res = client.post(
        "/api/calculate-plan",
        json={"mode": "scratch", "plants": []},
    )
    assert invalid_res.status_code == 422

    # Override tomato from 12x12 (22 L) to 15x15 (43 L)
    default_res = client.post(
        "/api/calculate-plan",
        json={
            "mode": "existing_pots",
            "plants": [{"plant_id": "tomato", "count": 1}],
        },
    )
    override_res = client.post(
        "/api/calculate-plan",
        json={
            "mode": "existing_pots",
            "plants": [{"plant_id": "tomato", "count": 1, "container_id": "15x15"}],
        },
    )
    assert default_res.status_code == 200
    assert override_res.status_code == 200
    assert default_res.json()["soil_mix"]["total_volume_liters"] == 22.0
    assert override_res.json()["soil_mix"]["total_volume_liters"] == 43.0
    # 15x15 override should also trigger the dry-twig tip
    tip_ids = {t["id"] for t in override_res.json()["tips"]}
    assert "large_bag_dry_twig_hack" in tip_ids


def test_http_otp_verify_lockout_after_five_failed_attempts() -> None:
    auth_router.reset_auth_stores()
    email = "lockout@example.com"
    send_res = client.post("/auth/send-otp", json={"email": email})
    assert send_res.status_code == 200

    record = auth_router._get_otp_record(email)
    assert record is not None
    otp_code, _, _ = record
    wrong_otp = "000000" if otp_code != "000000" else "999999"

    for _ in range(4):
        res = client.post("/auth/verify-otp", json={"email": email, "otp": wrong_otp})
        assert res.status_code == 401

    fifth_res = client.post("/auth/verify-otp", json={"email": email, "otp": wrong_otp})
    assert fifth_res.status_code == 429
    assert auth_router._get_otp_record(email) is None


def test_http_care_symptoms_and_diagnose_endpoints() -> None:
    symptoms_res = client.get("/api/care/symptoms")
    assert symptoms_res.status_code == 200
    symptoms = symptoms_res.json()
    assert len(symptoms) >= 7

    diagnose_res = client.post(
        "/api/care/diagnose",
        json={
            "plant_id": "brinjal",
            "stage": "fruiting",
            "container_id": "12x12",
            "sunlight_hours_band": "full",
            "symptom_id": "curling_leaves",
        },
    )
    assert diagnose_res.status_code == 200
    body = diagnose_res.json()
    assert body["plant"]["id"] == "brinjal"
    assert body["pot_check"]["recommended_container_id"] == "15x15"
    assert body["sunlight_check"] is None
    assert body["matched_symptom"]["id"] == "curling_leaves"

    missing_res = client.post(
        "/api/care/diagnose",
        json={"plant_id": "nonexistent_crop", "stage": "vegetative"},
    )
    assert missing_res.status_code == 404


def test_http_send_otp_ip_rate_limit() -> None:
    auth_router.reset_auth_stores()
    headers = {"X-Forwarded-For": "203.0.113.42"}
    for idx in range(auth_router.RATE_LIMIT_MAX_IP_REQUESTS):
        res = client.post(
            "/auth/send-otp",
            json={"email": f"user{idx}@example.com"},
            headers=headers,
        )
        assert res.status_code == 200

    blocked = client.post(
        "/auth/send-otp",
        json={"email": "extra@example.com"},
        headers=headers,
    )
    assert blocked.status_code == 429
    auth_router.reset_auth_stores()


def test_http_price_benchmarks_and_worked_examples_endpoints() -> None:
    bench_res = client.get("/api/price-benchmarks")
    assert bench_res.status_code == 200
    benchmarks = bench_res.json()
    assert len(benchmarks) >= 11
    assert any(b["id"] == "cocopeat" and len(b["check_links"]) >= 2 for b in benchmarks)

    examples_res = client.get("/api/worked-examples")
    assert examples_res.status_code == 200
    examples = examples_res.json()
    assert len(examples) >= 3
    first = examples[0]
    assert first["computed_plan"]["total_pots"] >= 3
    assert first["computed_plan"]["cost_breakdown"]["total_inr"] > 0

