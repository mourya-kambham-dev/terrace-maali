from datetime import datetime
import math
from typing import Literal, Optional
from pydantic import BaseModel, Field

from app.models.schemas import Season

SunlightBand = Literal["full", "partial", "shade"]
from app.services.soil_engine import (
    COCOPEAT_DRY_KG_PER_EXPANDED_LITER,
    COCOPEAT_INR_PER_KG,
    COCOPEAT_RATIO,
    COMPOST_RATIO,
    GARDEN_SOIL_INR_PER_KG,
    GARDEN_SOIL_KG_PER_LITER,
    NEEM_CAKE_G_PER_LITER,
    NEEM_CAKE_INR_PER_G,
    SOIL_RATIO,
    VERMICOMPOST_INR_PER_KG,
    VERMICOMPOST_KG_PER_LITER,
    get_all_containers,
    get_all_plants,
)

CityId = Literal[
    "bengaluru",
    "delhi",
    "mumbai",
    "chennai",
    "hyderabad",
    "pune",
    "kolkata",
]


class CityClimateProfile(BaseModel):
    id: CityId
    name: str
    climate_zone: str
    peak_summer_c: int
    monsoon_intensity: Literal["light", "moderate", "heavy"]
    summary: str


class CropSuitabilityAlert(BaseModel):
    plant_id: str
    plant_name: str
    status: Literal["thrives", "caution", "avoid"]
    message: str


class ClimateAdviceRequest(BaseModel):
    city: CityId
    season: Season
    plant_ids: list[str] = Field(default_factory=list)


class ClimateAdviceResponse(BaseModel):
    city: CityClimateProfile
    season: Season
    alert_mode: Literal["normal", "monsoon_shield", "heatwave_alert", "winter_sweet_spot"]
    mode_title: str
    soil_mix_tweak: str
    watering_rule: str
    action_checklist: list[str]
    crop_alerts: list[CropSuitabilityAlert]


class OptimizePlanRequest(BaseModel):
    budget_inr: int = Field(..., ge=300, le=20000)
    area_sqft: float = Field(..., ge=4, le=1000)
    weekly_minutes: int = Field(default=30, ge=10, le=300)
    sunlight_hours_band: SunlightBand = "full"
    season: Season = "summer"
    city: Optional[CityId] = None
    goal: Literal["quick_harvest", "max_variety", "low_effort"] = "quick_harvest"
    preferred_plant_ids: list[str] = Field(default_factory=list)
    preferred_tags: list[str] = Field(default_factory=list)
    max_bags: Optional[int] = Field(default=None, ge=1, le=20)


class OptimizedPlantPick(BaseModel):
    plant_id: str
    plant_name: str
    count: int
    container_id: str
    estimated_cost_inr: int
    footprint_sqft: float
    days_to_harvest: str
    reason: str


class OptimizePlanResponse(BaseModel):
    picks: list[OptimizedPlantPick]
    estimated_total_inr: int
    total_footprint_sqft: float
    first_harvest_days: int
    summary: str


class LocationContextResponse(BaseModel):
    city: CityId
    city_name: str
    season: Season
    month: int
    climate_zone: str
    typical_temp_c: str
    season_reason: str
    detected_from_coords: bool = False


CITY_COORDS: dict[CityId, tuple[float, float]] = {
    "bengaluru": (12.9716, 77.5946),
    "delhi": (28.6139, 77.2090),
    "mumbai": (19.0760, 72.8777),
    "chennai": (13.0827, 80.2707),
    "hyderabad": (17.3850, 78.4867),
    "pune": (18.5204, 73.8567),
    "kolkata": (22.5726, 88.3639),
}

# Monthly typical min–max temperature (°C) and dominant growing season per Indian city
_CITY_TEMP_BANDS: dict[CityId, dict[Season, str]] = {
    "bengaluru": {"winter": "15–27°C", "summer": "21–35°C", "monsoon": "19–28°C"},
    "delhi": {"winter": "8–22°C", "summer": "26–44°C", "monsoon": "26–35°C"},
    "mumbai": {"winter": "19–31°C", "summer": "25–35°C", "monsoon": "24–30°C"},
    "chennai": {"winter": "21–29°C", "summer": "27–39°C", "monsoon": "23–30°C"},
    "hyderabad": {"winter": "15–29°C", "summer": "25–41°C", "monsoon": "22–31°C"},
    "pune": {"winter": "12–29°C", "summer": "22–38°C", "monsoon": "21–28°C"},
    "kolkata": {"winter": "13–26°C", "summer": "26–38°C", "monsoon": "26–32°C"},
}

_MONTH_NAMES = [
    "", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _season_for_city_month(city: CityId, month: int) -> Season:
    if city == "chennai":
        if month in (10, 11, 12):
            return "monsoon"  # Northeast monsoon
        if month in (1, 2):
            return "winter"
        return "summer"
    if city == "delhi":
        if month in (7, 8, 9):
            return "monsoon"
        if month in (11, 12, 1, 2):
            return "winter"
        return "summer"  # Includes June heatwave
    # Bengaluru, Mumbai, Hyderabad, Pune, Kolkata
    if month in (6, 7, 8, 9) or (city in ("mumbai", "kolkata") and month == 10):
        return "monsoon"
    if month in (11, 12, 1, 2) or (month == 10 and city in ("bengaluru", "hyderabad", "pune")):
        return "winter"
    return "summer"


def get_location_context(
    city: Optional[CityId] = None,
    lat: Optional[float] = None,
    lon: Optional[float] = None,
    month: Optional[int] = None,
) -> LocationContextResponse:
    detected_from_coords = False
    resolved_city: CityId = city if city in CITY_PROFILES else "bengaluru"

    if city is None and lat is not None and lon is not None:
        resolved_city = min(
            CITY_COORDS.keys(),
            key=lambda cid: _haversine_km(lat, lon, CITY_COORDS[cid][0], CITY_COORDS[cid][1]),
        )
        detected_from_coords = True

    resolved_month = month if month is not None and 1 <= month <= 12 else datetime.now().month
    profile = CITY_PROFILES[resolved_city]
    season = _season_for_city_month(resolved_city, resolved_month)
    temp_band = _CITY_TEMP_BANDS[resolved_city][season]
    month_name = _MONTH_NAMES[resolved_month]

    season_label = {
        "winter": "cool winter growing window",
        "summer": "warm summer window",
        "monsoon": "active monsoon window",
    }[season]

    return LocationContextResponse(
        city=resolved_city,
        city_name=profile.name,
        season=season,
        month=resolved_month,
        climate_zone=profile.climate_zone,
        typical_temp_c=temp_band,
        season_reason=f"{month_name} in {profile.name} — {season_label} ({temp_band}).",
        detected_from_coords=detected_from_coords,
    )


CITY_PROFILES: dict[CityId, CityClimateProfile] = {
    "bengaluru": CityClimateProfile(
        id="bengaluru",
        name="Bengaluru",
        climate_zone="Mild Plateau",
        peak_summer_c=35,
        monsoon_intensity="moderate",
        summary="Year-round mild nights; ideal for almost all fruiting and leafy crops with light afternoon shade in April.",
    ),
    "delhi": CityClimateProfile(
        id="delhi",
        name="Delhi NCR",
        climate_zone="Extreme Continental",
        peak_summer_c=45,
        monsoon_intensity="moderate",
        summary="45°C dry heatwaves in May–June and crisp 8°C winters. Winter is prime for leafy greens; summer needs 50% shade net.",
    ),
    "mumbai": CityClimateProfile(
        id="mumbai",
        name="Mumbai / Coastal",
        climate_zone="Coastal Heavy Monsoon",
        peak_summer_c=36,
        monsoon_intensity="heavy",
        summary="2,400+ mm monsoon rains and high humidity. Drainage bricks under grow bags and fungal prevention are critical.",
    ),
    "chennai": CityClimateProfile(
        id="chennai",
        name="Chennai",
        climate_zone="Hot & Humid Coastal",
        peak_summer_c=41,
        monsoon_intensity="moderate",
        summary="Warm year-round with Oct–Dec northeast monsoon. Heat-tolerant greens, okra, and chillies outperform cool-weather crops.",
    ),
    "hyderabad": CityClimateProfile(
        id="hyderabad",
        name="Hyderabad",
        climate_zone="Semi-Arid Deccan",
        peak_summer_c=42,
        monsoon_intensity="moderate",
        summary="Dry 42°C summers and pleasant winters. Dry mulch + 30% cocopeat prevents rapid afternoon wilting.",
    ),
    "pune": CityClimateProfile(
        id="pune",
        name="Pune",
        climate_zone="Moderate Western Plateau",
        peak_summer_c=39,
        monsoon_intensity="moderate",
        summary="Pleasant nights and reliable monsoon. Great for tomatoes, chillies, herbs, and winter greens.",
    ),
    "kolkata": CityClimateProfile(
        id="kolkata",
        name="Kolkata",
        climate_zone="Humid Gangetic",
        peak_summer_c=39,
        monsoon_intensity="heavy",
        summary="Humid summers and heavy monsoon. Watch for mealybugs and powdery mildew; keep spacing generous for airflow.",
    ),
}


def list_cities() -> list[CityClimateProfile]:
    return list(CITY_PROFILES.values())


def get_climate_advice(req: ClimateAdviceRequest) -> ClimateAdviceResponse:
    city = CITY_PROFILES[req.city]
    plants_by_id = {p.id: p for p in get_all_plants()}

    if req.season == "monsoon" and city.monsoon_intensity == "heavy":
        alert_mode: Literal["normal", "monsoon_shield", "heatwave_alert", "winter_sweet_spot"] = "monsoon_shield"
        mode_title = f"Monsoon Shield Mode ({city.name})"
        soil_mix_tweak = "Cut cocopeat from 30% to 20% and add 10% coarse river sand or perlite so roots don't rot in 3-day downpours."
        watering_rule = "Pause manual watering on rainy days; only water if top 2 inches feel dry."
        action_checklist = [
            "Elevate every grow bag on 2 bricks so drain water flows freely.",
            "Mix 1 tsp Trichoderma viride per bag to block root rot.",
            "Clear terrace drain-pipe mesh before evening squalls.",
        ]
    elif req.season == "summer" and city.peak_summer_c >= 40:
        alert_mode = "heatwave_alert"
        mode_title = f"Heatwave Alert Mode ({city.peak_summer_c}°C)"
        soil_mix_tweak = "Keep full 30% cocopeat + add a 2-inch dry leaf or cocopeat mulch layer on top to cut evaporation by 40%."
        watering_rule = "Deep-water at 6:30 AM and mist/top-up at 6:00 PM on 40°C+ days."
        action_checklist = [
            "Drape a 50% green shade net 6 ft above fruiting bags between 11 AM and 4 PM.",
            "Group bags together to create a cooler humid micro-climate.",
            "Avoid transplanting seedlings after 9 AM.",
        ]
    elif req.season == "winter":
        alert_mode = "winter_sweet_spot"
        mode_title = f"Winter Peak Growing Window ({city.name})"
        soil_mix_tweak = "Standard 40-30-30 mix works great; top-dress with 2 handfuls of vermicompost every 25 days."
        watering_rule = "Water every 2–3 days in the morning; avoid evening watering to prevent mildew."
        action_checklist = [
            "Prioritize leafy greens (palak, coriander, methi) and tomatoes.",
            "Ensure full-sun plants sit away from low winter parapet shadows.",
        ]
    else:
        alert_mode = "normal"
        mode_title = f"Balanced {req.season.title()} Plan ({city.name})"
        soil_mix_tweak = "Standard 40% garden soil, 30% cocopeat, 30% vermicompost + neem cake."
        watering_rule = "Check top 1.5 inches of soil daily; water deeply until a few drops exit the base."
        action_checklist = [
            "Apply cold-pressed neem oil (5 ml/L) every 14 days as a preventive shield.",
            "Rotate pots 90° weekly for even sun exposure.",
        ]

    crop_alerts: list[CropSuitabilityAlert] = []
    for pid in req.plant_ids:
        plant = plants_by_id.get(pid)
        if not plant:
            continue
        if req.season in plant.best_seasons:
            crop_alerts.append(
                CropSuitabilityAlert(
                    plant_id=plant.id,
                    plant_name=plant.name.en,
                    status="thrives",
                    message=f"Thrives in {city.name} {req.season} ({plant.days_to_harvest or '45–60 days'}).",
                )
            )
        elif req.season == "summer" and city.peak_summer_c >= 40 and "leafy" in plant.tags:
            crop_alerts.append(
                CropSuitabilityAlert(
                    plant_id=plant.id,
                    plant_name=plant.name.en,
                    status="avoid",
                    message=f"Bolts or scorches in {city.name} {city.peak_summer_c}°C heat — move under 50% shade net or swap for Okra/Amaranth.",
                )
            )
        else:
            crop_alerts.append(
                CropSuitabilityAlert(
                    plant_id=plant.id,
                    plant_name=plant.name.en,
                    status="caution",
                    message=f"Off-peak for {req.season}; best in {', '.join(plant.best_seasons)}. Give extra care.",
                )
            )

    return ClimateAdviceResponse(
        city=city,
        season=req.season,
        alert_mode=alert_mode,
        mode_title=mode_title,
        soil_mix_tweak=soil_mix_tweak,
        watering_rule=watering_rule,
        action_checklist=action_checklist,
        crop_alerts=crop_alerts,
    )


def _estimate_unit_cost_inr(volume_liters: float, container_price: int) -> int:
    soil_cost = volume_liters * SOIL_RATIO * GARDEN_SOIL_KG_PER_LITER * GARDEN_SOIL_INR_PER_KG
    coco_cost = volume_liters * COCOPEAT_RATIO * COCOPEAT_DRY_KG_PER_EXPANDED_LITER * COCOPEAT_INR_PER_KG
    compost_cost = volume_liters * COMPOST_RATIO * VERMICOMPOST_KG_PER_LITER * VERMICOMPOST_INR_PER_KG
    neem_cost = volume_liters * NEEM_CAKE_G_PER_LITER * NEEM_CAKE_INR_PER_G
    return round(container_price + soil_cost + coco_cost + compost_cost + neem_cost)


def _parse_min_days(days_str: Optional[str]) -> int:
    if not days_str:
        return 45
    digits = "".join(ch if ch.isdigit() else " " for ch in days_str).split()
    return int(digits[0]) if digits else 45


def optimize_garden_plan(req: OptimizePlanRequest) -> OptimizePlanResponse:
    plants = get_all_plants()
    containers_by_id = {c.id: c for c in get_all_containers()}
    preferred_ids = set(req.preferred_plant_ids)
    preferred_tags = set(req.preferred_tags)

    # Filter & score plants based on preferences, sunlight, season, effort, and goal
    scored: list[tuple[float, object]] = []
    for p in plants:
        is_requested = p.id in preferred_ids
        if not is_requested:
            if req.sunlight_hours_band == "shade" and p.sun == "full":
                continue
            if req.sunlight_hours_band == "partial" and p.sun == "full" and req.goal == "low_effort":
                continue
            if req.weekly_minutes <= 20 and p.difficulty == "Moderate":
                continue

        score = 10.0
        if is_requested:
            score += 100.0
        matched_tags = preferred_tags.intersection(p.tags)
        if matched_tags:
            score += 25.0 * len(matched_tags)
        if req.season in p.best_seasons:
            score += 6.0
        if p.sun == "partial" or req.sunlight_hours_band == "full":
            score += 3.0
        if p.difficulty == "Easy":
            score += 3.0

        min_days = _parse_min_days(p.days_to_harvest)
        if req.goal == "quick_harvest":
            score += max(0.0, (70 - min_days) / 5.0)
        elif req.goal == "low_effort":
            if "tough" in p.tags or "herb" in p.tags:
                score += 5.0
        else:  # max_variety
            score += 2.0

        scored.append((score, p))

    scored.sort(key=lambda item: item[0], reverse=True)
    if not scored:
        # Fallback to toughest partial-shade plants
        scored = [(1.0, p) for p in plants if p.sun == "partial"][:3]

    picks_map: dict[str, OptimizedPlantPick] = {}
    spent = 0
    used_sqft = 0.0
    default_max_bags = 12 if req.weekly_minutes >= 45 else (7 if req.weekly_minutes >= 25 else 4)
    max_bags = req.max_bags if req.max_bags is not None else default_max_bags
    total_bags = 0

    # Round-robin pass 1 for variety, pass 2 to fill remaining budget/space
    max_rounds = 3 if req.goal != "max_variety" else 2
    for round_idx in range(max_rounds):
        for _, p in scored:
            if total_bags >= max_bags:
                break
            container = containers_by_id.get(p.recommended_container_id)
            if not container:
                continue
            unit_cost = _estimate_unit_cost_inr(container.volume_liters, container.price_inr)
            bag_sqft = round((container.size_inches / 12.0) ** 2 * 1.25, 2)

            if spent + unit_cost > req.budget_inr or used_sqft + bag_sqft > req.area_sqft:
                continue
            if round_idx == 0 and len(picks_map) >= max(6, len(preferred_ids)):
                continue

            spent += unit_cost
            used_sqft = round(used_sqft + bag_sqft, 2)
            total_bags += 1

            if p.id in picks_map:
                existing = picks_map[p.id]
                existing.count += 1
                existing.estimated_cost_inr += unit_cost
                existing.footprint_sqft = round(existing.footprint_sqft + bag_sqft, 2)
            else:
                matched_tags = sorted(preferred_tags.intersection(p.tags))
                if p.id in preferred_ids:
                    reason = "Requested in your search"
                elif matched_tags:
                    reason = f"Matches {', '.join(matched_tags)}"
                elif req.goal == "quick_harvest":
                    reason = f"Fast {p.days_to_harvest or '30–45 day'} harvest"
                else:
                    reason = f"Fits {req.sunlight_hours_band} sun & {req.season}"
                picks_map[p.id] = OptimizedPlantPick(
                    plant_id=p.id,
                    plant_name=p.name.en,
                    count=1,
                    container_id=container.id,
                    estimated_cost_inr=unit_cost,
                    footprint_sqft=bag_sqft,
                    days_to_harvest=p.days_to_harvest or "45–60 days",
                    reason=reason,
                )

    picks = list(picks_map.values())
    first_harvest = min((_parse_min_days(pk.days_to_harvest) for pk in picks), default=30)
    summary = (
        f"Selected {total_bags} grow bags across {len(picks)} crops for ₹{spent:,} "
        f"using {used_sqft} sq.ft. First harvest in ~{first_harvest} days."
        if picks
        else "Increase budget above ₹350 or area above 4 sq.ft to fit at least one starter bag."
    )

    return OptimizePlanResponse(
        picks=picks,
        estimated_total_inr=spent,
        total_footprint_sqft=used_sqft,
        first_harvest_days=first_harvest,
        summary=summary,
    )
