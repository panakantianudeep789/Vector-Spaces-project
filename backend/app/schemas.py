"""Pydantic request and response schemas for VectorSpace Studio API."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


class VectorOperationRequest(BaseModel):
    operation: Literal["add", "subtract", "scalar_multiply"]
    vectors: list[list[float]] = Field(..., min_length=1)
    scalars: list[float] | None = None
    labels: list[str] | None = None


class LinearCombinationRequest(BaseModel):
    vectors: list[list[float]] = Field(..., min_length=1)
    scalars: list[float] = Field(..., min_length=1)
    labels: list[str] | None = None


class IndependenceRequest(BaseModel):
    vectors: list[list[float]] = Field(..., min_length=1)
    labels: list[str] | None = None
    tolerance: float | None = Field(default=None, gt=0)


class BasisRequest(BaseModel):
    vectors: list[list[float]] = Field(..., min_length=1)
    labels: list[str] | None = None
    tolerance: float | None = Field(default=None, gt=0)


class SensorAnalyzeRequest(BaseModel):
    selected_columns: list[str] | None = None
    standardize: bool = False
    tolerance: float | None = Field(default=None, gt=0)
    rows: list[dict[str, Any]] | None = None
