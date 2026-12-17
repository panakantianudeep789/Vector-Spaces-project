"""Vector operations and linear combination calculations."""

from __future__ import annotations

import math
from typing import Sequence

import numpy as np

from .matrix_ops import format_vector, round_value, validate_vector_list


def perform_vector_operation(
    operation: str,
    vectors: Sequence[Sequence[float]],
    scalars: Sequence[float] | None = None,
    labels: Sequence[str] | None = None,
) -> dict:
    """Perform vector addition, subtraction, or scalar multiplication."""
    cleaned = validate_vector_list(vectors)
    dim = len(cleaned[0])
    num_vectors = len(cleaned)
    vec_labels = list(labels) if labels and len(labels) == num_vectors else [
        f"v{i + 1}" for i in range(num_vectors)
    ]
    np_vecs = [np.asarray(v, dtype=np.float64) for v in cleaned]

    op = operation.lower().strip()
    if op == "add":
        if num_vectors < 2:
            raise ValueError("Vector addition requires at least 2 vectors.")
        result = np.sum(np_vecs, axis=0)
        expr = " + ".join(vec_labels)
        coord_steps = [
            f"Component {c + 1}: " + " + ".join(f"{v[c]:g}" for v in cleaned) + f" = {round_value(result[c]):g}"
            for c in range(dim)
        ]
        explanation = (
            f"Vector addition adds corresponding components of {num_vectors} vectors in R^{dim}: "
            f"{expr} = {format_vector(result)}."
        )
    elif op == "subtract":
        if num_vectors < 2:
            raise ValueError("Vector subtraction requires at least 2 vectors.")
        result = np_vecs[0].copy()
        for v in np_vecs[1:]:
            result = result - v
        expr = " - ".join(vec_labels)
        coord_steps = [
            f"Component {c + 1}: " + " - ".join(f"{v[c]:g}" for v in cleaned) + f" = {round_value(result[c]):g}"
            for c in range(dim)
        ]
        explanation = (
            f"Vector subtraction subtracts corresponding components sequentially: "
            f"{expr} = {format_vector(result)}."
        )
    elif op == "scalar_multiply":
        scalar = float(scalars[0]) if scalars else 1.0
        if not math.isfinite(scalar):
            raise ValueError("Scalar value must be finite.")
        result = scalar * np_vecs[0]
        expr = f"{scalar:g} * {vec_labels[0]}"
        coord_steps = [
            f"Component {c + 1}: {scalar:g} * {cleaned[0][c]:g} = {round_value(result[c]):g}"
            for c in range(dim)
        ]
        explanation = (
            f"Scalar multiplication scales every component of {vec_labels[0]} by {scalar:g}, "
            f"producing {format_vector(result)}."
        )
    else:
        raise ValueError(
            f"Unsupported operation '{operation}'. Use 'add', 'subtract', or 'scalar_multiply'."
        )

    result_list = [round_value(x) for x in result.tolist()]
    magnitude = round_value(float(np.linalg.norm(result)))

    extra: dict = {"result_magnitude": magnitude}
    if num_vectors == 2 and op in {"add", "subtract"}:
        dot = float(np.dot(np_vecs[0], np_vecs[1]))
        extra["dot_product"] = round_value(dot)
        n1, n2 = float(np.linalg.norm(np_vecs[0])), float(np.linalg.norm(np_vecs[1]))
        if n1 > 0 and n2 > 0:
            cos_theta = max(-1.0, min(1.0, dot / (n1 * n2)))
            extra["angle_degrees"] = round_value(math.degrees(math.acos(cos_theta)), 2)

    return {
        "operation": op,
        "dimension": dim,
        "expression": f"{expr} = {format_vector(result_list)}",
        "input_vectors": [
            {
                "label": vec_labels[i],
                "coordinates": [round_value(x) for x in cleaned[i]],
                "magnitude": round_value(float(np.linalg.norm(np_vecs[i]))),
            }
            for i in range(num_vectors)
        ],
        "result_vector": result_list,
        "steps": coord_steps,
        "explanation": explanation,
        **extra,
    }


def compute_linear_combination(
    vectors: Sequence[Sequence[float]],
    scalars: Sequence[float],
    labels: Sequence[str] | None = None,
) -> dict:
    """Compute v = c1*v1 + c2*v2 + ... + cn*vn."""
    cleaned = validate_vector_list(vectors)
    if len(scalars) != len(cleaned):
        raise ValueError(
            f"Expected {len(cleaned)} scalar coefficients to match {len(cleaned)} vectors, got {len(scalars)}."
        )

    clean_scalars: list[float] = []
    for i, s in enumerate(scalars):
        fs = float(s)
        if not math.isfinite(fs):
            raise ValueError(f"Scalar coefficient {i + 1} must be finite.")
        clean_scalars.append(fs)

    dim = len(cleaned[0])
    num_vectors = len(cleaned)
    vec_labels = list(labels) if labels and len(labels) == num_vectors else [
        f"v{i + 1}" for i in range(num_vectors)
    ]

    scaled_vectors = []
    result = np.zeros(dim, dtype=np.float64)
    terms = []
    for i in range(num_vectors):
        np_v = np.asarray(cleaned[i], dtype=np.float64)
        scaled = clean_scalars[i] * np_v
        result = result + scaled
        scaled_vectors.append({
            "label": vec_labels[i],
            "scalar": round_value(clean_scalars[i]),
            "original": [round_value(x) for x in cleaned[i]],
            "scaled": [round_value(x) for x in scaled.tolist()],
        })
        terms.append(f"({round_value(clean_scalars[i]):g}){vec_labels[i]}")

    result_list = [round_value(x) for x in result.tolist()]
    coord_steps = [
        f"Component {c + 1}: "
        + " + ".join(
            f"({round_value(clean_scalars[i]):g} * {round_value(cleaned[i][c]):g})"
            for i in range(num_vectors)
        )
        + f" = {result_list[c]:g}"
        for c in range(dim)
    ]

    expression = " + ".join(terms) + f" = {format_vector(result_list)}"
    explanation = (
        f"A linear combination scales each vector by its scalar coefficient and sums the scaled vectors. "
        f"In R^{dim}, combining {num_vectors} vector(s) yields {format_vector(result_list)} "
        f"with magnitude {round_value(float(np.linalg.norm(result))):g}."
    )

    return {
        "dimension": dim,
        "expression": expression,
        "terms": scaled_vectors,
        "result_vector": result_list,
        "result_magnitude": round_value(float(np.linalg.norm(result))),
        "steps": coord_steps,
        "explanation": explanation,
    }
