"""Comprehensive tests for VectorSpace Studio math engine and FastAPI endpoints."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_vector_addition_2d():
    res = client.post(
        "/api/vector/operations",
        json={"operation": "add", "vectors": [[2, 1], [1, 3]], "labels": ["A", "B"]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["result_vector"] == [3.0, 4.0]
    assert data["dimension"] == 2


def test_vector_scalar_multiplication_3d():
    res = client.post(
        "/api/vector/operations",
        json={"operation": "scalar_multiply", "vectors": [[2, -1, 4]], "scalars": [3], "labels": ["A"]},
    )
    assert res.status_code == 200
    assert res.json()["result_vector"] == [6.0, -3.0, 12.0]


def test_linear_combination():
    res = client.post(
        "/api/vector/linear-combination",
        json={"vectors": [[2, 1], [1, 3]], "scalars": [2, -1], "labels": ["A", "B"]},
    )
    assert res.status_code == 200
    assert res.json()["result_vector"] == [3.0, -1.0]


def test_independence_independent_2d():
    res = client.post(
        "/api/independence/analyze",
        json={"vectors": [[1, 0], [0, 1]]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["is_independent"] is True
    assert data["rank"] == 2
    assert data["redundant_vectors"] == []


def test_independence_dependent_rectangular_2x3():
    # 3 vectors in R^2 (rectangular 2x3 matrix) -> must be dependent, rank 2
    res = client.post(
        "/api/independence/analyze",
        json={"vectors": [[1, 0], [0, 1], [1, 1]]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["is_independent"] is False
    assert data["rank"] == 2
    assert data["matrix_shape"] == [2, 3]
    assert len(data["redundant_vectors"]) == 1
    assert data["redundant_vectors"][0]["label"] == "v3"


def test_independence_rectangular_3x2_independent():
    # 2 vectors in R^3 (rectangular 3x2 matrix) -> independent
    res = client.post(
        "/api/independence/analyze",
        json={"vectors": [[1, 0, 2], [0, 1, -1]]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["is_independent"] is True
    assert data["rank"] == 2
    assert data["matrix_shape"] == [3, 2]


def test_independence_zero_vector():
    res = client.post(
        "/api/independence/analyze",
        json={"vectors": [[1, 2], [0, 0]]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["is_independent"] is False
    assert data["rank"] == 1
    assert data["redundant_vectors"][0]["label"] == "v2"


def test_basis_and_dimension_standard_example():
    res = client.post(
        "/api/basis/calculate",
        json={"vectors": [[1, 0], [0, 1], [1, 1]]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["dimension"] == 2
    assert [b["label"] for b in data["basis_vectors"]] == ["v1", "v2"]
    assert [b["coordinates"] for b in data["basis_vectors"]] == [[1.0, 0.0], [0.0, 1.0]]
    assert len(data["redundant_vectors"]) == 1
    assert data["redundant_vectors"][0]["label"] == "v3"


def test_basis_all_zero_vectors():
    res = client.post(
        "/api/basis/calculate",
        json={"vectors": [[0, 0, 0], [0, 0, 0]]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["dimension"] == 0
    assert data["basis_vectors"] == []
    assert len(data["redundant_vectors"]) == 2


def test_invalid_and_empty_inputs():
    # Empty vectors -> 422 Pydantic validation error
    res_empty = client.post("/api/independence/analyze", json={"vectors": []})
    assert res_empty.status_code == 422

    # Mismatched dimensions -> 400
    res_mismatch = client.post(
        "/api/basis/calculate",
        json={"vectors": [[1, 2], [1, 2, 3]]},
    )
    assert res_mismatch.status_code == 400


def test_sensor_sample_and_analysis():
    sample_res = client.get("/api/sensor/sample")
    assert sample_res.status_code == 200
    sample = sample_res.json()
    assert "Temperature" in sample["numeric_columns"]
    assert "Sensor_Output" in sample["numeric_columns"]

    analyze_res = client.post(
        "/api/sensor/analyze",
        json={
            "selected_columns": [
                "Temperature",
                "Humidity",
                "Pressure",
                "Light_Intensity",
                "Sensor_Output",
            ],
            "standardize": False,
        },
    )
    assert analyze_res.status_code == 200
    analysis = analyze_res.json()
    assert analysis["rank"] == 4
    assert analysis["redundant_feature_count"] == 1
    assert analysis["redundant_features"][0]["label"] == "Sensor_Output"


def test_sensor_csv_upload_with_missing_and_invalid():
    csv_bytes = (
        b"Time,Temp,Hum,Derived\n"
        b"1,10,20,30\n"
        b"2,15,25,40\n"
        b"3,20,30,50\n"
        b"4,,35,60\n"
    )
    upload_res = client.post(
        "/api/sensor/upload",
        files={"file": ("test.csv", csv_bytes, "text/csv")},
    )
    assert upload_res.status_code == 200
    preview = upload_res.json()
    assert preview["missing_counts"]["Temp"] == 1

    analyze_res = client.post(
        "/api/sensor/analyze",
        json={"selected_columns": ["Temp", "Hum", "Derived"], "rows": preview["rows"]},
    )
    assert analyze_res.status_code == 200
    data = analyze_res.json()
    assert data["dropped_rows"] == 1
    assert data["observation_count"] == 3
    assert data["rank"] == 2  # Derived = Temp + Hum

    bad_res = client.post(
        "/api/sensor/upload",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert bad_res.status_code == 400
