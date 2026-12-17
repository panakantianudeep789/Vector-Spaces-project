"""Matrix construction, numerical tolerance, and rank utilities."""

from __future__ import annotations

import math
from typing import Iterable, Sequence

import numpy as np

DEFAULT_TOLERANCE = 1e-9


def validate_vector_list(
    vectors: Sequence[Sequence[float]],
    expected_dim: int | None = None,
) -> list[list[float]]:
    """Validate that vectors are non-empty, finite, and share the same dimension."""
    if not vectors:
        raise ValueError("At least one vector is required.")

    cleaned: list[list[float]] = []
    dim: int | None = expected_dim
    for idx, vec in enumerate(vectors):
        if not vec:
            raise ValueError(f"Vector {idx + 1} cannot be empty.")
        if dim is None:
            dim = len(vec)
        elif len(vec) != dim:
            raise ValueError(
                f"Dimension mismatch: Vector {idx + 1} has dimension {len(vec)}, expected {dim}."
            )
        row: list[float] = []
        for val in vec:
            fval = float(val)
            if not math.isfinite(fval):
                raise ValueError(f"Vector {idx + 1} contains a non-finite value.")
            row.append(fval)
        cleaned.append(row)

    return cleaned


def vectors_to_column_matrix(vectors: Sequence[Sequence[float]]) -> np.ndarray:
    """Construct an M x N matrix where each input vector is a column."""
    cleaned = validate_vector_list(vectors)
    return np.column_stack([np.asarray(v, dtype=np.float64) for v in cleaned])


def compute_effective_tolerance(
    matrix: np.ndarray,
    tolerance: float | None = None,
) -> float:
    """Compute a numerical tolerance appropriate for the matrix scale."""
    if tolerance is not None:
        if tolerance <= 0 or not math.isfinite(tolerance):
            raise ValueError("Tolerance must be a positive finite number.")
        return float(tolerance)

    if matrix.size == 0:
        return DEFAULT_TOLERANCE

    s_max = float(np.linalg.norm(matrix, ord=2))
    eps_tol = float(np.finfo(np.float64).eps * max(matrix.shape) * s_max)
    return max(DEFAULT_TOLERANCE, eps_tol)


def compute_rank_and_svd(
    matrix: np.ndarray,
    tolerance: float | None = None,
) -> tuple[int, np.ndarray, float]:
    """Compute matrix rank using SVD singular values and effective tolerance."""
    if matrix.size == 0:
        return 0, np.array([], dtype=np.float64), DEFAULT_TOLERANCE

    singular_values = np.linalg.svd(matrix, compute_uv=False)
    eff_tol = compute_effective_tolerance(matrix, tolerance)
    rank = int(np.sum(singular_values > eff_tol))
    return rank, singular_values, eff_tol


def round_value(value: float, decimals: int = 4) -> float:
    """Round small near-zero values cleanly to 0.0."""
    rounded = round(float(value), decimals)
    return 0.0 if abs(rounded) < 10 ** (-decimals) else rounded


def matrix_to_rows(matrix: np.ndarray, decimals: int = 4) -> list[list[float]]:
    """Convert a 2D NumPy array to a JSON-serializable list of rows."""
    return [
        [round_value(val, decimals) for val in row]
        for row in matrix.tolist()
    ]


def format_vector(vec: Iterable[float], decimals: int = 4) -> str:
    """Format a vector as '(x, y)' or '(x, y, z)'."""
    parts = []
    for v in vec:
        rv = round_value(float(v), decimals)
        if rv.is_integer():
            parts.append(str(int(rv)))
        else:
            parts.append(f"{rv:g}")
    return f"({', '.join(parts)})"
