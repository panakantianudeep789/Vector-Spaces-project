"""Endpoints for Feature 2: Linear Independence Analyzer."""

from fastapi import APIRouter, HTTPException

from app.schemas import IndependenceRequest
from math_engine.independence import analyze_linear_independence

router = APIRouter(prefix="/api/independence", tags=["Linear Independence"])


@router.post("/analyze")
def analyze_independence(payload: IndependenceRequest) -> dict:
    try:
        return analyze_linear_independence(
            vectors=payload.vectors,
            labels=payload.labels,
            tolerance=payload.tolerance,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
