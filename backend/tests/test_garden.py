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
