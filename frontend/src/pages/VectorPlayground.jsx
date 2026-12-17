import { useEffect, useMemo, useState } from 'react';
import { Compass, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import EducationalPanel from '../components/EducationalPanel';
import PlotlyChart from '../components/PlotlyChart';

const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

const DEFAULT_VECTORS_2D = [
  { label: 'A', coords: [2, 1], scalar: 1 },
  { label: 'B', coords: [1, 3], scalar: 1 },
];

const DEFAULT_VECTORS_3D = [
  { label: 'A', coords: [2, 1, 1], scalar: 1 },
  { label: 'B', coords: [1, 3, -1], scalar: 1 },
];

export default function VectorPlayground() {
  const [dim, setDim] = useState(2);
  const [mode, setMode] = useState('linear_combination'); // 'linear_combination' | 'add' | 'subtract' | 'scalar_multiply'
  const [vectors, setVectors] = useState(DEFAULT_VECTORS_2D);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchDimension = (newDim) => {
    setDim(newDim);
    setVectors((prev) =>
      prev.map((v) => ({
        ...v,
        coords:
          newDim === 3
            ? [v.coords[0] ?? 0, v.coords[1] ?? 0, v.coords[2] ?? 1]
            : [v.coords[0] ?? 0, v.coords[1] ?? 0],
      }))
    );
  };

  const addVector = () => {
    const nextChar = String.fromCharCode(65 + (vectors.length % 26));
    const label = vectors.some((v) => v.label === nextChar)
      ? `V${vectors.length + 1}`
      : nextChar;
    setVectors((prev) => [
      ...prev,
      { label, coords: dim === 3 ? [1, 1, 1] : [1, 1], scalar: 1 },
    ]);
  };

  const removeVector = (idx) => {
    if (vectors.length <= 1) return;
    setVectors((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateCoord = (vIdx, cIdx, val) => {
    const num = val === '' || val === '-' ? 0 : Number(val);
    setVectors((prev) =>
      prev.map((v, i) =>
        i === vIdx
          ? { ...v, coords: v.coords.map((c, j) => (j === cIdx ? (Number.isFinite(num) ? num : 0) : c)) }
          : v
      )
    );
  };

  const updateScalar = (vIdx, val) => {
    const num = Number(val);
    setVectors((prev) =>
      prev.map((v, i) => (i === vIdx ? { ...v, scalar: Number.isFinite(num) ? num : 0 } : v))
    );
  };

  const loadSample = (type) => {
    if (type === '2d_example') {
      setDim(2);
      setMode('add');
      setVectors([
        { label: 'A', coords: [2, 1], scalar: 1 },
        { label: 'B', coords: [1, 3], scalar: 1 },
      ]);
    } else if (type === '2d_combo') {
      setDim(2);
      setMode('linear_combination');
      setVectors([
        { label: 'A', coords: [2, 1], scalar: 2 },
        { label: 'B', coords: [1, 3], scalar: -1 },
      ]);
    } else if (type === '3d_combo') {
      setDim(3);
      setMode('linear_combination');
      setVectors([
        { label: 'A', coords: [2, 0, 1], scalar: 1.5 },
        { label: 'B', coords: [0, 2, 1], scalar: 1 },
        { label: 'C', coords: [1, -1, 2], scalar: -0.5 },
      ]);
    }
  };

  useEffect(() => {
    let active = true;
    const run = async () => {
      setLoading(true);
      setError('');
      try {
        const coords = vectors.map((v) => v.coords.slice(0, dim));
        const labels = vectors.map((v) => v.label);
        const scalars = vectors.map((v) => v.scalar);

        let res;
        if (mode === 'linear_combination') {
          res = await api.linearCombination({ vectors: coords, scalars, labels });
        } else if (mode === 'scalar_multiply') {
          res = await api.vectorOperations({
            operation: 'scalar_multiply',
            vectors: [coords[0]],
            scalars: [scalars[0]],
            labels: [labels[0]],
          });
        } else {
          if (coords.length < 2) {
            setError('Addition and subtraction require at least 2 vectors.');
            setResult(null);
            setLoading(false);
            return;
          }
          res = await api.vectorOperations({
            operation: mode,
            vectors: coords,
            labels,
          });
        }
        if (active) setResult(res);
      } catch (err) {
        if (active) {
          setError(err.message);
          setResult(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const timer = setTimeout(run, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [vectors, dim, mode]);

  const { plotData, plotLayout } = useMemo(() => {
    const activeVectors = mode === 'scalar_multiply' ? [vectors[0]] : vectors;
    const resVec = result?.result_vector || null;

    if (dim === 2) {
      const traces = activeVectors.map((v, idx) => {
        const [x, y] = v.coords;
        const color = COLORS[idx % COLORS.length];
        return {
          type: 'scatter',
          mode: 'lines+markers+text',
          name: `${v.label} (${x}, ${y})`,
          x: [0, x],
          y: [0, y],
          text: ['', `${v.label}(${x}, ${y})`],
          textposition: 'top center',
          line: { color, width: 3 },
          marker: { size: [4, 9], color },
        };
      });

      const annotations = activeVectors.map((v, idx) => ({
        x: v.coords[0],
        y: v.coords[1],
        ax: 0,
        ay: 0,
        xref: 'x',
        yref: 'y',
        axref: 'x',
        ayref: 'y',
        showarrow: true,
        arrowhead: 3,
        arrowsize: 1.2,
        arrowwidth: 2.2,
        arrowcolor: COLORS[idx % COLORS.length],
      }));

      if (resVec) {
        const [rx, ry] = resVec;
        traces.push({
          type: 'scatter',
          mode: 'lines+markers+text',
          name: `Result (${rx}, ${ry})`,
          x: [0, rx],
          y: [0, ry],
          text: ['', `Result(${rx}, ${ry})`],
          textposition: 'top right',
          line: { color: '#e11d48', width: 4, dash: 'dash' },
          marker: { size: [5, 11], color: '#e11d48', symbol: 'diamond' },
        });
        annotations.push({
          x: rx,
          y: ry,
          ax: 0,
          ay: 0,
          xref: 'x',
          yref: 'y',
          axref: 'x',
          ayref: 'y',
          showarrow: true,
          arrowhead: 2,
          arrowsize: 1.4,
          arrowwidth: 2.5,
          arrowcolor: '#e11d48',
        });
      }

      const allCoords = [
        ...activeVectors.flatMap((v) => [Math.abs(v.coords[0]), Math.abs(v.coords[1])]),
        ...(resVec ? [Math.abs(resVec[0]), Math.abs(resVec[1])] : []),
        4,
      ];
      const bound = Math.ceil(Math.max(...allCoords) * 1.25);

      return {
        plotData: traces,
        plotLayout: {
          title: '2D Vector Space Visualization',
          xaxis: { title: 'X-axis', range: [-bound, bound], scaleanchor: 'y', scaleratio: 1 },
          yaxis: { title: 'Y-axis', range: [-bound, bound] },
          annotations,
          showlegend: true,
          legend: { orientation: 'h', y: -0.18 },
        },
      };
    }

    // 3D mode
    const traces = activeVectors.map((v, idx) => {
      const [x, y, z] = v.coords;
      const color = COLORS[idx % COLORS.length];
      return {
        type: 'scatter3d',
        mode: 'lines+markers+text',
        name: `${v.label} (${x}, ${y}, ${z})`,
        x: [0, x],
        y: [0, y],
        z: [0, z],
        text: ['', v.label],
        line: { color, width: 5 },
        marker: { size: [2, 5], color },
      };
    });

    if (resVec) {
      const [rx, ry, rz] = resVec;
      traces.push({
        type: 'scatter3d',
        mode: 'lines+markers+text',
        name: `Result (${rx}, ${ry}, ${rz})`,
        x: [0, rx],
        y: [0, ry],
        z: [0, rz],
        text: ['', `Result(${rx}, ${ry}, ${rz})`],
        line: { color: '#e11d48', width: 7, dash: 'dash' },
        marker: { size: [3, 7], color: '#e11d48', symbol: 'diamond' },
      });
    }

    return {
      plotData: traces,
      plotLayout: {
        title: '3D Vector Space Visualization',
        scene: {
          xaxis: { title: 'X' },
          yaxis: { title: 'Y' },
          zaxis: { title: 'Z' },
        },
        showlegend: true,
        legend: { orientation: 'h', y: -0.1 },
      },
    };
  }, [vectors, dim, mode, result]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <Compass className="w-4 h-4" />
            Feature 1 • Group Member 1
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Interactive Vector Playground
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadSample('2d_example')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Sample: A + B
          </button>
          <button
            type="button"
            onClick={() => loadSample('2d_combo')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/60 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Sample: 2A - B
          </button>
          <button
            type="button"
            onClick={() => loadSample('3d_combo')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Sample: 3D Span
          </button>
        </div>
      </div>

      <EducationalPanel
        concept="A vector space is a collection of vectors that can be added together and multiplied by scalars while remaining inside the same space."
        definition="For vectors v1, ..., vn in R^d and scalars c1, ..., cn in R, vector addition and scalar multiplication combine to form linear combinations."
        formula="v = c₁v₁ + c₂v₂ + ... + cₙvₙ"
        example="Given A = (2, 1) and B = (1, 3), A + B = (3, 4), while 2A - B = 2(2, 1) - (1, 3) = (3, -1)."
        application="Used in 2D/3D game physics (forces & velocities), robotics kinematics, and computer graphics transformations."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
            {/* Dimension & Operation */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                {[2, 3].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => switchDimension(d)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      dim === d
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {d}D Space (R^{d})
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setVectors(dim === 3 ? DEFAULT_VECTORS_3D : DEFAULT_VECTORS_2D);
                  setMode('linear_combination');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                { id: 'linear_combination', label: 'Linear Combo' },
                { id: 'add', label: 'Add (∑v)' },
                { id: 'subtract', label: 'Subtract' },
                { id: 'scalar_multiply', label: 'Scalar Mult' },
              ].map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setMode(op.id)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    mode === op.id
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>

            {/* Vector Inputs */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Input Vectors
                </span>
                {mode !== 'scalar_multiply' && (
                  <button
                    type="button"
                    onClick={addVector}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Vector
                  </button>
                )}
              </div>

              {(mode === 'scalar_multiply' ? [vectors[0]] : vectors).map((vec, vIdx) => (
                <div
                  key={vIdx}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[vIdx % COLORS.length] }}
                      />
                      <span className="font-bold text-sm">{vec.label}</span>
                    </div>
                    {mode !== 'scalar_multiply' && vectors.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVector(vIdx)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className={`grid gap-2 ${dim === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                    {['x', 'y', 'z'].slice(0, dim).map((axis, cIdx) => (
                      <label key={axis} className="block">
                        <span className="text-[11px] font-medium text-slate-500 uppercase">{axis}</span>
                        <input
                          type="number"
                          step="0.5"
                          value={vec.coords[cIdx] ?? 0}
                          onChange={(e) => updateCoord(vIdx, cIdx, e.target.value)}
                          className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </label>
                    ))}
                  </div>

                  {(mode === 'linear_combination' || mode === 'scalar_multiply') && (
                    <div className="pt-1">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-600 dark:text-slate-400 font-medium">
                          Scalar c<sub>{vIdx + 1}</sub>
                        </span>
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {vec.scalar}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-5"
                        max="5"
                        step="0.5"
                        value={vec.scalar}
                        onChange={(e) => updateScalar(vIdx, e.target.value)}
                        className="w-full accent-indigo-600 cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Result Card */}
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          {result && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Resultant Vector
                </span>
                {loading && <span className="text-xs text-slate-400">Updating...</span>}
              </div>

              <div className="p-3 rounded-xl bg-slate-900 text-white font-mono text-sm overflow-x-auto">
                {result.expression}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-slate-500">Magnitude ||v||</span>
                  <div className="font-mono font-bold text-sm mt-0.5">{result.result_magnitude}</div>
                </div>
                {result.angle_degrees !== undefined && (
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <span className="text-slate-500">Angle Between</span>
                    <div className="font-mono font-bold text-sm mt-0.5">{result.angle_degrees}°</div>
                  </div>
                )}
              </div>

              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                {result.steps?.map((s, i) => (
                  <div key={i} className="font-mono">
                    • {s}
                  </div>
                ))}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1 border-t border-slate-100 dark:border-slate-800">
                {result.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Graph */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm h-full min-h-[480px]">
            <PlotlyChart data={plotData} layout={plotLayout} className="w-full h-[500px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
