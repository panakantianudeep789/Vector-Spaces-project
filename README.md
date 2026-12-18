# VectorSpace Studio – Interactive Vector Space Learning and Analysis Platform

A full-stack BTech Computer Science group project (Module 2: **Vector Spaces, Basis and Dimension**) built with **React, Vite, Tailwind CSS, Plotly.js, FastAPI, NumPy, and Pandas**.

---

## Project Overview

VectorSpace Studio bridges abstract linear algebra theory and real-world computing applications across five integrated, interactive modules:

1. **Interactive Vector Playground (Group Member 1):** 2D & 3D vector addition, subtraction, scalar multiplication, and linear combinations with live coefficient sliders and dynamic Plotly vector plots.
2. **Linear Independence Analyzer (Group Member 2):** Converts input vectors into column matrices (supporting rectangular $M \times N$ matrices), computes SVD rank via NumPy with scale-aware numerical tolerance, and identifies redundant vectors.
3. **Basis & Dimension Calculator (Group Member 3):** Extracts an original-column basis for the span of input vectors (via reorthogonalized Gram-Schmidt), computes subspace dimension, and provides step-by-step explanations.
4. **RGB Color Space Simulator (Group Member 4):** Demonstrates how digital RGB colors are linear combinations `C = r(1,0,0) + g(0,1,0) + b(0,0,1)` with interactive sliders, presets, and a 3D color-cube plot.
5. **Sensor Data Analyzer (Group Member 5):** Uses Pandas to load built-in or user-uploaded CSV sensor datasets, handles missing values, constructs feature matrices, computes rank, identifies redundant sensor channels, and visualizes multi-channel telemetry.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 4, Plotly.js, Lucide Icons
- **Backend:** Python, FastAPI, Pydantic, Uvicorn
- **Math & Data Engine:** NumPy (SVD, Matrix Rank, Linear Algebra), Pandas (CSV Parsing & Telemetry)
- **Testing:** Pytest, HTTPX

---

## Folder Structure

```text
vector spaces project/
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI entry point, CORS & optional static frontend serving
│   │   ├── schemas.py             # Pydantic validation schemas
│   │   └── routers/
│   │       ├── vector.py          # /api/vector/*
│   │       ├── independence.py    # /api/independence/analyze
│   │       ├── basis.py           # /api/basis/calculate
│   │       └── sensor.py          # /api/sensor/*
│   ├── math_engine/
│   │   ├── vector_ops.py          # Vector operations & linear combinations
│   │   ├── matrix_ops.py          # Matrix construction, tolerance, SVD rank
│   │   ├── independence.py        # Linear independence & redundancy analysis
│   │   ├── basis.py               # Original-column basis selection
│   │   ├── dimension.py           # Subspace dimension helper
│   │   └── sensor_analysis.py     # Pandas CSV parsing & column-space rank
│   ├── data/
│   │   └── sample_sensor_data.csv # Built-in sensor dataset
│   ├── tests/
│   │   └── test_api_and_math.py   # Pytest suite
│   └── requirements.txt
├── frontend/
│   ├── public/
│   │   └── plotly.min.js
│   ├── src/
│   │   ├── api/client.js          # REST API client
│   │   ├── components/            # Layout, PlotlyChart, EducationalPanel, MatrixDisplay
│   │   ├── context/ThemeContext.jsx
│   │   ├── pages/                 # HomeDashboard + 5 features + AboutProject
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── render.yaml                    # Render single-service full-stack deployment config
└── README.md
```

---

## Installation & Setup

### 1. Backend (Python / FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Frontend (React / Vite)

```powershell
cd frontend
npm install
```

---

## Running the Application

Start the backend server (from `backend/`):

```powershell
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000
```

Start the frontend dev server (from `frontend/`):

```powershell
npm run dev
```

Open **http://localhost:5173** in your browser. Vite proxies `/api/*` requests to `http://127.0.0.1:8000`.

---

## Running Backend Tests

From `backend/`:

```powershell
.\.venv\Scripts\pytest -v
```

---

## Deployment

The repository includes `render.yaml` for single-service full-stack deployment on Render:

- **Build command:** `pip install -r backend/requirements.txt && cd frontend && npm install && npm run build`
- **Start command:** `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health check:** `/api/health`

When `frontend/dist` exists, FastAPI automatically serves the built React app at `/`.

---

## API Endpoints

- `GET /api/health` – Service health check
- `POST /api/vector/operations` – Vector addition, subtraction, scalar multiplication
- `POST /api/vector/linear-combination` – Linear combination `c1*v1 + ... + cn*vn`
- `POST /api/independence/analyze` – Matrix rank & linear independence analysis
- `POST /api/basis/calculate` – Original-column basis & dimension calculation
- `GET /api/sensor/sample` – Built-in sample sensor dataset preview
- `POST /api/sensor/upload` – Upload and validate a CSV file
- `POST /api/sensor/analyze` – Column-space rank & redundant feature analysis
