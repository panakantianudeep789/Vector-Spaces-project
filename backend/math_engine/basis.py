"""Basis and dimension calculation for the span of input vectors."""

from __future__ import annotations

from typing import Sequence

from .independence import (
    describe_redundant_vectors,
    select_independent_column_indices,
)
from .matrix_ops import (
    compute_rank_and_svd,
    format_vector,
    matrix_to_rows,
    round_value,
    validate_vector_list,
    vectors_to_column_matrix,
)


def calculate_basis_and_dimension(
    vectors: Sequence[Sequence[float]],
    labels: Sequence[str] | None = None,
    tolerance: float | None = None,
) -> dict:
    """Find an original-column basis for the span of given vectors and its dimension."""
    cleaned = validate_vector_list(vectors)
    num_vectors = len(cleaned)
    dim = len(cleaned[0])
    vec_labels = list(labels) if labels and len(labels) == num_vectors else [
        f"v{i + 1}" for i in range(num_vectors)
    ]

    matrix = vectors_to_column_matrix(cleaned)
    rank, singular_values, eff_tol = compute_rank_and_svd(matrix, tolerance)

    basis_indices = select_independent_column_indices(matrix, rank, eff_tol)
    redundant_vectors = describe_redundant_vectors(matrix, basis_indices, vec_labels, eff_tol)

    basis_vectors = [
        {
            "index": idx,
            "label": vec_labels[idx],
            "coordinates": [round_value(x) for x in cleaned[idx]],
            "formatted": format_vector(cleaned[idx]),
        }
        for idx in basis_indices
    ]

    steps = [
        f"Step 1: Arrange the {num_vectors} input vector(s) in R^{dim} as columns of a {dim}x{num_vectors} matrix A.",
        f"Step 2: Compute the numerical rank of A via SVD (tolerance = {eff_tol:.2e}), giving rank(A) = {rank}.",
        f"Step 3: The dimension of Span({', '.join(vec_labels)}) equals rank(A) = {rank}.",
    ]
    if basis_vectors:
        basis_names = ", ".join(b["label"] for b in basis_vectors)
        steps.append(
            f"Step 4: Select {rank} linearly independent original column(s) via orthogonalization: {{{basis_names}}}."
        )
    else:
        steps.append("Step 4: All input vectors are zero vectors, so the basis is empty ({}) and dimension is 0.")

    if redundant_vectors:
        red_names = ", ".join(r["label"] for r in redundant_vectors)
        steps.append(
            f"Step 5: Identify redundant vector(s) {{{red_names}}} that lie within the span of the selected basis."
        )
    else:
        steps.append("Step 5: No redundant vectors found; all input vectors belong to the basis.")

    if rank == 0:
        explanation = (
            "All input vectors are zero vectors. The span is the trivial subspace {0}, "
            "which has dimension 0 and an empty basis."
        )
    elif not redundant_vectors:
        explanation = (
            f"All {num_vectors} input vector(s) are linearly independent, so they form a basis "
            f"of dimension {rank} for their span in R^{dim}."
        )
    else:
        basis_names = ", ".join(b["label"] for b in basis_vectors)
        red_names = ", ".join(r["label"] for r in redundant_vectors)
        explanation = (
            f"The span of the {num_vectors} vectors has dimension {rank}. "
            f"A valid basis selected from the original vectors is {{{basis_names}}}. "
            f"The remaining vector(s) {{{red_names}}} are redundant because they can be expressed as linear combinations of the basis."
        )

    return {
        "ambient_dimension": dim,
        "num_vectors": num_vectors,
        "matrix_shape": [dim, num_vectors],
        "matrix": matrix_to_rows(matrix),
        "dimension": rank,
        "basis_vectors": basis_vectors,
        "redundant_vectors": redundant_vectors,
        "singular_values": [round_value(float(s), 6) for s in singular_values.tolist()],
        "tolerance_used": eff_tol,
        "steps": steps,
        "explanation": explanation,
        "input_vectors": [
            {
                "label": vec_labels[i],
                "coordinates": [round_value(x) for x in cleaned[i]],
                "formatted": format_vector(cleaned[i]),
            }
            for i in range(num_vectors)
        ],
    }
