"""Sensor dataset parsing and column-space linear algebra analysis."""

from __future__ import annotations

import io
from pathlib import Path
from typing import Sequence

import numpy as np
import pandas as pd

from .independence import (
    describe_redundant_vectors,
    select_independent_column_indices,
)
from .matrix_ops import compute_rank_and_svd, round_value

SAMPLE_DATASET_PATH = Path(__file__).resolve().parent.parent / "data" / "sample_sensor_data.csv"


def load_sample_dataset() -> pd.DataFrame:
    """Load the built-in sample sensor dataset."""
    if not SAMPLE_DATASET_PATH.exists():
        raise FileNotFoundError("Sample sensor dataset file not found.")
    return pd.read_csv(SAMPLE_DATASET_PATH)


def parse_csv_bytes(content: bytes) -> pd.DataFrame:
    """Parse uploaded CSV bytes safely into a DataFrame."""
    if not content or not content.strip():
        raise ValueError("Uploaded CSV file is empty.")
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as exc:
        raise ValueError(f"Invalid CSV format: {exc}") from exc

    if df.empty or len(df.columns) == 0:
        raise ValueError("CSV file contains no rows or columns.")
    return df


def dataframe_preview(df: pd.DataFrame, max_rows: int = 500) -> dict:
    """Return column metadata and preview rows for frontend table & selection."""
    numeric_cols: list[str] = []
    non_numeric_cols: list[str] = []

    for col in df.columns:
        coerced = pd.to_numeric(df[col], errors="coerce")
        # Treat a column as numeric if at least half of non-null entries are numeric and at least 1 valid number exists
        non_null_orig = int(df[col].notna().sum())
        valid_num = int(coerced.notna().sum())
        if valid_num > 0 and (non_null_orig == 0 or valid_num >= max(1, non_null_orig // 2)):
            numeric_cols.append(str(col))
        else:
            non_numeric_cols.append(str(col))

    preview_df = df.head(max_rows).where(pd.notna(df.head(max_rows)), None)
    rows = preview_df.to_dict(orient="records")

    missing_counts = {str(col): int(df[col].isna().sum()) for col in df.columns}

    return {
        "row_count": int(len(df)),
        "column_count": int(len(df.columns)),
        "columns": [str(c) for c in df.columns],
        "numeric_columns": numeric_cols,
        "non_numeric_columns": non_numeric_cols,
        "missing_counts": missing_counts,
        "rows": rows,
    }


def analyze_sensor_dataframe(
    df: pd.DataFrame,
    selected_columns: Sequence[str] | None = None,
    standardize: bool = False,
    tolerance: float | None = None,
) -> dict:
    """Analyze selected numerical columns as vectors in R^m (m = number of valid observations)."""
    preview = dataframe_preview(df)
    available_numeric = preview["numeric_columns"]

    if not available_numeric:
        raise ValueError("Dataset contains no numerical columns suitable for vector analysis.")

    if selected_columns:
        cols = [c for c in selected_columns if c in df.columns]
        missing_requested = [c for c in selected_columns if c not in df.columns]
        if missing_requested:
            raise ValueError(f"Requested column(s) not found: {', '.join(missing_requested)}")
    else:
        cols = available_numeric

    if not cols:
        raise ValueError("Please select at least one numerical column for analysis.")

    # Coerce selected columns to numeric and drop rows with NaN in the selected subset
    sub_df = df[cols].apply(pd.to_numeric, errors="coerce")
    total_rows = len(sub_df)
    non_numeric_or_missing_rows = int(sub_df.isna().any(axis=1).sum())
    clean_df = sub_df.dropna(axis=0, how="any")

    if clean_df.empty:
        raise ValueError(
            "No complete numerical rows remain after removing missing or non-numeric values in the selected columns."
        )

    matrix = clean_df.to_numpy(dtype=np.float64)
    analysis_matrix = matrix.copy()

    if standardize:
        stds = np.std(analysis_matrix, axis=0, ddof=0)
        means = np.mean(analysis_matrix, axis=0)
        # Avoid division by zero for constant columns
        safe_stds = np.where(stds > 1e-12, stds, 1.0)
        analysis_matrix = (analysis_matrix - means) / safe_stds

    rank, singular_values, eff_tol = compute_rank_and_svd(analysis_matrix, tolerance)
    basis_indices = select_independent_column_indices(analysis_matrix, rank, eff_tol)
    redundant_info = describe_redundant_vectors(analysis_matrix, basis_indices, list(cols), eff_tol)

    basis_columns = [cols[i] for i in basis_indices]
    redundant_columns = [r["label"] for r in redundant_info]

    # Column statistics
    column_stats = []
    for i, col in enumerate(cols):
        col_vals = matrix[:, i]
        column_stats.append({
            "column": col,
            "mean": round_value(float(np.mean(col_vals)), 3),
            "std": round_value(float(np.std(col_vals)), 3),
            "min": round_value(float(np.min(col_vals)), 3),
            "max": round_value(float(np.max(col_vals)), 3),
            "is_basis": i in basis_indices,
        })

    # Chart series (up to 100 observations for crisp rendering)
    chart_limit = min(100, len(clean_df))
    x_labels = (
        df.loc[clean_df.index[:chart_limit], df.columns[0]].astype(str).tolist()
        if df.columns[0] not in cols and len(df.columns) > 0
        else [f"Obs {k + 1}" for k in range(chart_limit)]
    )
    series = {
        col: [round_value(float(v), 4) for v in clean_df[col].iloc[:chart_limit].tolist()]
        for col in cols
    }

    num_obs, num_features = analysis_matrix.shape
    if rank == num_features:
        explanation = (
            f"All {num_features} selected sensor features are linearly independent (rank = {rank}). "
            f"Each feature contributes a unique direction in the {num_obs}-dimensional observation space."
        )
    else:
        explanation = (
            f"The {num_obs}x{num_features} feature matrix has rank {rank} (< {num_features}). "
            f"Only {rank} feature(s) ({', '.join(basis_columns)}) are needed to form a basis for the column space, "
            f"while {', '.join(redundant_columns)} {'is' if len(redundant_columns) == 1 else 'are'} linearly dependent "
            f"(redundant) within numerical tolerance {eff_tol:.2e}."
        )

    return {
        "observation_count": int(num_obs),
        "total_rows": int(total_rows),
        "dropped_rows": non_numeric_or_missing_rows,
        "selected_columns": list(cols),
        "matrix_shape": [int(num_obs), int(num_features)],
        "standardized": standardize,
        "rank": rank,
        "independent_feature_count": rank,
        "redundant_feature_count": int(num_features - rank),
        "basis_columns": basis_columns,
        "redundant_features": redundant_info,
        "singular_values": [round_value(float(s), 6) for s in singular_values.tolist()],
        "tolerance_used": eff_tol,
        "column_stats": column_stats,
        "chart": {
            "x_labels": x_labels,
            "series": series,
        },
        "explanation": explanation,
        "scaling_note": (
            "Numerical rank depends on both the chosen singular-value tolerance and feature scaling. "
            "Features with very large units (e.g., Pressure ~1013 vs Temperature ~25) can dominate singular values; "
            "toggle Standardization (z-score) to compare features on an equal scale."
        ),
    }
