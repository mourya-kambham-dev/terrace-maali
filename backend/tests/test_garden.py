from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, SQLModel, create_engine

from app.db import get_session
from app.main import app
from app.routers.auth import _create_session_token


@pytest.fixture()
def garden_client() -> Generator[TestClient, None, None]:
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)

    def _override_session() -> Generator[Session, None, None]:
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_session] = _override_session
    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.clear()


def _auth_headers(email: str = "gardener@example.com", name: str = "Asha") -> dict[str, str]:
    token = _create_session_token(email=email, name=name, provider="email_otp")
    return {"Authorization": f"Bearer {token}"}


def test_garden_requires_auth(garden_client: TestClient) -> None:
    res = garden_client.get("/api/garden/pots")
    assert res.status_code == 401


def test_create_list_update_log_and_delete_pot(garden_client: TestClient) -> None:
    headers = _auth_headers()

    # Create a pot
    create_res = garden_client.post(
        "/api/garden/pots",
        headers=headers,
        json={
            "plant_id": "tomato",
            "container_id": "12x12",
            "nickname": "Balcony Corner Tomato",
            "stage": "seedling",
        },
    )
    assert create_res.status_code == 201
    pot = create_res.json()
    pot_id = pot["id"]
    assert pot["plant_name"] == "Tomato"
    assert pot["needs_attention"] is True
    assert "water" in pot["next_action"].lower()

    # Log watering
    log_res = garden_client.post(
        f"/api/garden/pots/{pot_id}/logs",
        headers=headers,
        json={"action": "watered", "notes": "Morning soak"},
    )
    assert log_res.status_code == 201
    logged = log_res.json()
    assert logged["days_since_watered"] == 0
    assert logged["needs_attention"] is False
    assert len(logged["recent_logs"]) == 1
    assert logged["recent_logs"][0]["action"] == "watered"

    # Update stage
    patch_res = garden_client.patch(
        f"/api/garden/pots/{pot_id}",
        headers=headers,
        json={"stage": "flowering"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["stage"] == "flowering"

    # List pots
    list_res = garden_client.get("/api/garden/pots", headers=headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    # Other user cannot see or delete this pot
    other_headers = _auth_headers(email="other@example.com", name="Ravi")
    assert garden_client.get("/api/garden/pots", headers=other_headers).json() == []
    assert garden_client.delete(f"/api/garden/pots/{pot_id}", headers=other_headers).status_code == 404

    # Owner deletes pot
    del_res = garden_client.delete(f"/api/garden/pots/{pot_id}", headers=headers)
    assert del_res.status_code == 204
    assert garden_client.get("/api/garden/pots", headers=headers).json() == []


def test_saved_plans_crud(garden_client: TestClient) -> None:
    headers = _auth_headers()

    create_res = garden_client.post(
        "/api/garden/plans",
        headers=headers,
        json={
            "start_mode": "scratch",
            "budget_tier": "starter",
            "sunlight_band": "full",
            "selected_plants": {"tomato": 2},
            "pot_overrides": {"tomato": "12x12"},
            "plan_payload": {"cost_breakdown": {"total_inr": 450}, "soil_mix": {"total_volume_liters": 30}},
        },
    )
    assert create_res.status_code == 201
    plan = create_res.json()
    plan_id = plan["id"]
    assert plan["selected_plants"] == {"tomato": 2}

    list_res = garden_client.get("/api/garden/plans", headers=headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    del_res = garden_client.delete(f"/api/garden/plans/{plan_id}", headers=headers)
    assert del_res.status_code == 204
    assert garden_client.get("/api/garden/plans", headers=headers).json() == []


def test_plan_patch_and_activate_with_spatial_layout(garden_client: TestClient) -> None:
    headers = _auth_headers()

    create_res = garden_client.post(
        "/api/garden/plans",
        headers=headers,
        json={
            "start_mode": "scratch",
            "budget_tier": "starter",
            "sunlight_band": "full",
            "selected_plants": {"tomato": 1, "coriander": 1},
            "layout": {
                "size": "medium",
                "shade_edge": "top",
                "placements": [
                    {
                        "plant_id": "tomato",
                        "container_id": "12x12",
                        "sunlight_band": "full",
                        "x_pct": 65.0,
                        "y_pct": 70.0,
                    },
                    {
                        "plant_id": "coriander",
                        "container_id": "9x9",
                        "sunlight_band": "partial",
                        "x_pct": 25.0,
                        "y_pct": 20.0,
                    },
                ],
            },
        },
    )
    assert create_res.status_code == 201
    plan = create_res.json()
    assert plan["status"] == "draft"
    plan_id = plan["id"]

    patch_res = garden_client.patch(
        f"/api/garden/plans/{plan_id}",
        headers=headers,
        json={"status": "shopping"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "shopping"

    act_res = garden_client.post(f"/api/garden/plans/{plan_id}/activate", headers=headers)
    assert act_res.status_code == 200
    activated = act_res.json()
    assert activated["plan"]["status"] == "active"
    assert activated["created_count"] == 2
    assert len(activated["pots"]) == 2
    assert {p["sunlight_band"] for p in activated["pots"]} == {"full", "partial"}
    assert all(p["plan_id"] == plan_id for p in activated["pots"])

    # Setup queue progress should be initialized
    prog_res = garden_client.get(f"/api/garden/progress/setup:{plan_id}", headers=headers)
    assert prog_res.status_code == 200
    assert prog_res.json()["data"]["completed_steps"] == []

    # Idempotent second call returns existing pots without duplicating
    act_again = garden_client.post(f"/api/garden/plans/{plan_id}/activate", headers=headers)
    assert act_again.status_code == 200
    assert act_again.json()["created_count"] == 0
    assert len(act_again.json()["pots"]) == 2


def test_batch_care_logging_and_cadence(garden_client: TestClient) -> None:
    headers = _auth_headers()
    pot_ids = []
    for pid, cid in [("tomato", "12x12"), ("coriander", "9x9")]:
        res = garden_client.post(
            "/api/garden/pots",
            headers=headers,
            json={"plant_id": pid, "container_id": cid, "sunlight_band": "full"},
        )
        assert res.status_code == 201
        pot_ids.append(res.json()["id"])

    batch_res = garden_client.post(
        "/api/garden/care/batch",
        headers=headers,
        json={"pot_ids": pot_ids, "action": "watered", "notes": "Morning batch"},
    )
    assert batch_res.status_code == 201
    updated = batch_res.json()
    assert len(updated) == 2
    assert all(p["days_since_watered"] == 0 for p in updated)
    assert all(p["needs_attention"] is False for p in updated)

    # Unowned / missing pot fails atomically with 404
    other_headers = _auth_headers(email="other@example.com", name="Ravi")
    bad_res = garden_client.post(
        "/api/garden/care/batch",
        headers=other_headers,
        json={"pot_ids": pot_ids, "action": "watered"},
    )
    assert bad_res.status_code == 404


def test_context_aware_watering_cadence() -> None:
    from app.routers.garden import _compute_next_action, _watering_interval_days

    assert _watering_interval_days(8.0, "full", "summer") == 1
    assert _watering_interval_days(22.0, "full", "monsoon") == 4

    msg_summer, attn_summer = _compute_next_action(
        days_since_planted=5,
        days_since_watered=1,
        stage="seedling",
        logs=[],
        container_volume_l=8.0,
        sunlight_band="full",
        season="summer",
    )
    assert attn_summer is True
    assert "summer" in msg_summer

    _, attn_monsoon = _compute_next_action(
        days_since_planted=5,
        days_since_watered=2,
        stage="seedling",
        logs=[],
        container_volume_l=20.0,
        sunlight_band="partial",
        season="monsoon",
    )
    assert attn_monsoon is False
