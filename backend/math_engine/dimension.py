"""Dimension calculation helpers."""

from __future__ import annotations

from typing import Sequence

from .matrix_ops import compute_rank_and_svd, vectors_to_column_matrix


def calculate_span_dimension(
    vectors: Sequence[Sequence[float]],
    tolerance: float | None = None,
) -> int:
    """Return the dimension of the span of the given vectors."""
    matrix = vectors_to_column_matrix(vectors)
    rank, _, _ = compute_rank_and_svd(matrix, tolerance)
    return rank
