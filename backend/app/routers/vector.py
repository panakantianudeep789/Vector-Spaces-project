"""Endpoints for Feature 1: Interactive Vector Playground."""

from fastapi import APIRouter, HTTPException

from app.schemas import LinearCombinationRequest, VectorOperationRequest
from math_engine.vector_ops import compute_linear_combination, perform_vector_operation

router = APIRouter(prefix="/api/vector", tags=["Vector Operations"])


@router.post("/operations")
def vector_operations(payload: VectorOperationRequest) -> dict:
    try:
        return perform_vector_operation(
            operation=payload.operation,
            vectors=payload.vectors,
            scalars=payload.scalars,
            labels=payload.labels,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/linear-combination")
def linear_combination(payload: LinearCombinationRequest) -> dict:
    try:
        return compute_linear_combination(
            vectors=payload.vectors,
            scalars=payload.scalars,
            labels=payload.labels,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
