"""Endpoints for Feature 5: Sensor Data Analyzer."""

from fastapi import APIRouter, File, HTTPException, UploadFile
import pandas as pd

from app.schemas import SensorAnalyzeRequest
from math_engine.sensor_analysis import (
    analyze_sensor_dataframe,
    dataframe_preview,
    load_sample_dataset,
    parse_csv_bytes,
)

router = APIRouter(prefix="/api/sensor", tags=["Sensor Data Analysis"])


@router.get("/sample")
def get_sample_sensor_data() -> dict:
    try:
        df = load_sample_dataset()
        return dataframe_preview(df)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.post("/upload")
async def upload_sensor_csv(file: UploadFile = File(...)) -> dict:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file.")

    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="CSV file exceeds 5 MB size limit.")

    try:
        df = parse_csv_bytes(content)
        return dataframe_preview(df)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/analyze")
def analyze_sensor_data(payload: SensorAnalyzeRequest) -> dict:
    try:
        if payload.rows is not None:
            if not payload.rows:
                raise ValueError("Provided dataset rows cannot be empty.")
            df = pd.DataFrame(payload.rows)
        else:
            df = load_sample_dataset()

        return analyze_sensor_dataframe(
            df=df,
            selected_columns=payload.selected_columns,
            standardize=payload.standardize,
            tolerance=payload.tolerance,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
