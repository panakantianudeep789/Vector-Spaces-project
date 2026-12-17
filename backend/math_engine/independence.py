"""Linear independence analysis for arbitrary M x N vector sets."""

from __future__ import annotations

from typing import Sequence

import numpy as np

from .matrix_ops import (
    compute_rank_and_svd,
    format_vector,
    matrix_to_rows,
    round_value,
    validate_vector_list,
    vectors_to_column_matrix,
)


def select_independent_column_indices(
    matrix: np.ndarray,
    rank: int,
    tol: float,
) -> list[int]:
    """Select `rank` linearly independent column indices from `matrix` using reorthogonalized Gram-Schmidt."""
    num_cols = matrix.shape[1]
    if rank == 0 or num_cols == 0:
        return []

    selected: list[int] = []
    q_cols: list[np.ndarray] = []

    def residual_vector(col_vec: np.ndarray) -> np.ndarray:
        r = col_vec.copy()
        for q in q_cols:
            r = r - float(np.dot(q, r)) * q
        # Second pass for numerical stability
        for q in q_cols:
            r = r - float(np.dot(q, r)) * q
        return r

    # Pass 1: preserve original left-to-right order when columns are clearly independent
    for idx in range(num_cols):
        if len(selected) == rank:
            break
        col = matrix[:, idx]
        r = residual_vector(col)
        norm_r = float(np.linalg.norm(r))
        if norm_r > tol:
            selected.append(idx)
            q_cols.append(r / norm_r)

    # Pass 2: fallback in case of near-collinear early columns
    while len(selected) < rank:
        best_idx = -1
        best_norm = -1.0
        best_r = None
        for idx in range(num_cols):
            if idx in selected:
                continue
            r = residual_vector(matrix[:, idx])
            norm_r = float(np.linalg.norm(r))
            if norm_r > best_norm:
                best_norm = norm_r
                best_idx = idx
                best_r = r
        if best_idx == -1 or best_r is None or best_norm <= 0:
            break
        selected.append(best_idx)
        q_cols.append(best_r / best_norm)

    return sorted(selected)


def describe_redundant_vectors(
    matrix: np.ndarray,
    basis_indices: list[int],
    labels: list[str],
    tol: float,
) -> list[dict]:
    """Express each redundant vector as a linear combination of the basis vectors."""
    num_cols = matrix.shape[1]
    redundant: list[dict] = []

    B = matrix[:, basis_indices] if basis_indices else np.empty((matrix.shape[0], 0))

    for idx in range(num_cols):
        if idx in basis_indices:
            continue
        col = matrix[:, idx]
        col_norm = float(np.linalg.norm(col))
        if col_norm <= tol:
            redundant.append({
                "index": idx,
                "label": labels[idx],
                "vector": [round_value(x) for x in col.tolist()],
                "reason": f"{labels[idx]} is the zero vector, which makes any set containing it linearly dependent.",
                "combination": f"{labels[idx]} = 0",
            })
            continue

        if B.shape[1] == 0:
            redundant.append({
                "index": idx,
                "label": labels[idx],
                "vector": [round_value(x) for x in col.tolist()],
                "reason": f"{labels[idx]} is redundant.",
                "combination": None,
            })
            continue

        coeffs, _, _, _ = np.linalg.lstsq(B, col, rcond=None)
        terms = []
        for b_pos, b_idx in enumerate(basis_indices):
            c = round_value(float(coeffs[b_pos]), 4)
            if abs(c) > 1e-6:
                if not terms:
                    terms.append(f"{c:g}*{labels[b_idx]}")
                elif c < 0:
                    terms.append(f"- {abs(c):g}*{labels[b_idx]}")
                else:
                    terms.append(f"+ {c:g}*{labels[b_idx]}")

        combo_str = f"{labels[idx]} = " + (" ".join(terms) if terms else "0")
        redundant.append({
            "index": idx,
            "label": labels[idx],
            "vector": [round_value(x) for x in col.tolist()],
            "reason": f"{labels[idx]} can be written as a linear combination of other vectors ({combo_str}).",
            "combination": combo_str,
        })

    return redundant


def analyze_linear_independence(
    vectors: Sequence[Sequence[float]],
    labels: Sequence[str] | None = None,
    tolerance: float | None = None,
) -> dict:
    """Analyze whether a set of vectors is linearly independent or dependent."""
    cleaned = validate_vector_list(vectors)
    num_vectors = len(cleaned)
    dim = len(cleaned[0])
    vec_labels = list(labels) if labels and len(labels) == num_vectors else [
        f"v{i + 1}" for i in range(num_vectors)
    ]

    matrix = vectors_to_column_matrix(cleaned)
    rank, singular_values, eff_tol = compute_rank_and_svd(matrix, tolerance)
    is_independent = rank == num_vectors

    basis_indices = select_independent_column_indices(matrix, rank, eff_tol)
    redundant_vectors = (
        []
        if is_independent
        else describe_redundant_vectors(matrix, basis_indices, vec_labels, eff_tol)
    )

    if is_independent:
        status_label = "Linearly Independent"
        explanation = (
            f"The {num_vectors} vector(s) in R^{dim} form a {dim}x{num_vectors} matrix with rank {rank}. "
            f"Because rank ({rank}) equals the number of vectors ({num_vectors}), the only solution to "
            f"c1*v1 + ... + c{num_vectors}*v{num_vectors} = 0 is the trivial solution c1 = ... = c{num_vectors} = 0."
        )
    else:
        status_label = "Linearly Dependent"
        if num_vectors > dim:
            extra_note = (
                f" Note that {num_vectors} vectors in R^{dim} exceed the space dimension {dim}, "
                f"so they are guaranteed to be linearly dependent."
            )
        else:
            extra_note = ""
        explanation = (
            f"The {num_vectors} vector(s) in R^{dim} form a {dim}x{num_vectors} matrix with rank {rank}. "
            f"Because rank ({rank}) is smaller than the number of vectors ({num_vectors}), at least one vector "
            f"is a linear combination of the others (or is the zero vector).{extra_note}"
        )

    return {
        "dimension": dim,
        "num_vectors": num_vectors,
        "matrix_shape": [dim, num_vectors],
        "matrix": matrix_to_rows(matrix),
        "rank": rank,
        "is_independent": is_independent,
        "status": status_label,
        "tolerance_used": eff_tol,
        "singular_values": [round_value(float(s), 6) for s in singular_values.tolist()],
        "input_vectors": [
            {
                "label": vec_labels[i],
                "coordinates": [round_value(x) for x in cleaned[i]],
                "formatted": format_vector(cleaned[i]),
            }
            for i in range(num_vectors)
        ],
        "independent_subset_labels": [vec_labels[i] for i in basis_indices],
        "redundant_vectors": redundant_vectors,
        "explanation": explanation,
    }
