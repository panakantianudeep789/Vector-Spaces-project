"""Endpoints for Feature 3: Basis and Dimension Calculator."""

from fastapi import APIRouter, HTTPException

from app.schemas import BasisRequest
from math_engine.basis import calculate_basis_and_dimension

router = APIRouter(prefix="/api/basis", tags=["Basis and Dimension"])


@router.post("/calculate")
def calculate_basis(payload: BasisRequest) -> dict:
    try:
        return calculate_basis_and_dimension(
            vectors=payload.vectors,
            labels=payload.labels,
            tolerance=payload.tolerance,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
