from typing import Annotated, Literal, Optional

from fastapi import APIRouter, Query

from app.models.schemas import (
    BasicsResponse,
    Container,
    Plant,
    PriceBenchmark,
    Season,
    WorkedExample,
)
from app.services.soil_engine import (
    get_all_containers,
    get_all_plants,
    get_basics_cards,
    get_price_benchmarks,
    get_worked_examples,
)

router = APIRouter(prefix="/api", tags=["plants"])


@router.get("/plants", response_model=list[Plant])
def list_plants(
    sun: Optional[Literal["full", "partial"]] = Query(
        default=None, description="Filter by sunlight requirement ('full' or 'partial')."
    ),
    tag: Optional[str] = Query(
        default=None, description="Filter by plant tag (e.g. 'tough', 'leafy', 'herb')."
    ),
    max_bag: Optional[int] = Query(
        default=None,
        ge=6,
        le=36,
        description="Filter plants that fit in grow bags up to this size (inches).",
    ),
    season: Annotated[
        Optional[Season],
        Query(description="Filter by best sowing season ('summer', 'monsoon', or 'winter')."),
    ] = None,
    difficulty: Annotated[
        Optional[Literal["Easy", "Moderate"]],
        Query(description="Filter by difficulty ('Easy' or 'Moderate')."),
    ] = None,
) -> list[Plant]:
    """Return beginner-friendly Indian terrace plants with optional filters."""
    plants = get_all_plants()

    if sun is not None:
        plants = [p for p in plants if p.sun == sun]
    if tag is not None:
        normalized_tag = tag.strip().lower()
        plants = [p for p in plants if normalized_tag in {t.lower() for t in p.tags}]
    if max_bag is not None:
        plants = [p for p in plants if p.min_bag_size <= max_bag]
    if season is not None:
        plants = [p for p in plants if season in p.best_seasons]
    if difficulty is not None:
        plants = [p for p in plants if p.difficulty == difficulty]

    return plants


@router.get("/containers", response_model=list[Container])
def list_containers() -> list[Container]:
    """Return standard Indian HDPE grow-bag / pot sizes and base INR prices."""
    return get_all_containers()


@router.get("/basics", response_model=BasicsResponse)
def list_basics(
    topic: Optional[str] = Query(
        default=None,
        description="Optional topic filter (soil, sun, containers, watering, pests, buying).",
    ),
) -> BasicsResponse:
    """Return 5-Minute Basics gardening fundamental cards."""
    cards = get_basics_cards(topic=topic)
    return BasicsResponse(total=len(cards), cards=cards)


@router.get("/price-benchmarks", response_model=list[PriceBenchmark])
def list_price_benchmarks() -> list[PriceBenchmark]:
    """Return market price ranges, benchmark dates, and external verification links."""
    return get_price_benchmarks()


@router.get("/worked-examples", response_model=list[WorkedExample])
def list_worked_examples() -> list[WorkedExample]:
    """Return real-world worked terrace garden examples with computed math and timelines."""
    return get_worked_examples()

