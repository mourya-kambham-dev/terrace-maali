from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.db import check_db_connection
from app.models.schemas import HealthResponse
from app.routers import auth, calculator, care, garden, intelligence, plants
from app.services.soil_engine import clear_catalog_cache

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def otp_ip_rate_limit_middleware(request: Request, call_next):
    """Apply per-IP rate limiting before /auth/send-otp executes."""
    if request.method == "POST" and request.url.path == "/auth/send-otp":
        forwarded = request.headers.get("x-forwarded-for", "")
        client_ip = (
            forwarded.split(",", 1)[0].strip()
            if forwarded
            else (request.client.host if request.client else "")
        )
        try:
            auth.check_ip_otp_rate_limit(client_ip)
        except HTTPException as exc:
            return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})
    return await call_next(request)


app.include_router(auth.router)
app.include_router(plants.router)
app.include_router(calculator.router)
app.include_router(care.router)
app.include_router(intelligence.router)
app.include_router(garden.router)


@app.get("/api/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    """Return service health status."""
    return HealthResponse(status="ok")


@app.get("/api/health/db", response_model=HealthResponse)
def db_health_check() -> HealthResponse:
    """Verify live database connectivity."""
    check_db_connection()
    return HealthResponse(status="ok")


@app.post("/api/health/refresh-catalogs", response_model=HealthResponse)
def refresh_catalogs() -> HealthResponse:
    """Clear in-memory catalog cache so Supabase edits take effect immediately."""
    clear_catalog_cache()
    return HealthResponse(status="ok")
