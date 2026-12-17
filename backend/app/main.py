"""FastAPI application entry point for VectorSpace Studio."""

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.routers import basis, independence, sensor, vector

app = FastAPI(
    title="VectorSpace Studio API",
    description="Interactive Vector Space Learning and Analysis Platform Backend",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(vector.router)
app.include_router(independence.router)
app.include_router(basis.router)
app.include_router(sensor.router)


@app.get("/api/health")
def health_check() -> dict:
    return {"status": "ok", "service": "VectorSpace Studio API"}


# Optional: serve built React frontend when deployed as a single full-stack service
FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if FRONTEND_DIST.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIST), html=True), name="frontend")
