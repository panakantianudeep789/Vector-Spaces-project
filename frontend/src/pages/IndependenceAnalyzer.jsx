import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, GitBranch, Play, Plus, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import EducationalPanel from '../components/EducationalPanel';
import MatrixDisplay from '../components/MatrixDisplay';

export default function IndependenceAnalyzer() {
  const [dim, setDim] = useState(2);
  const [vectors, setVectors] = useState([
    [1, 0],
    [0, 1],
    [1, 1],
  ]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchDim = (newDim) => {
    setDim(newDim);
    setVectors((prev) =>
      prev.map((v) =>
        newDim === 3 ? [v[0] ?? 0, v[1] ?? 0, v[2] ?? 0] : [v[0] ?? 0, v[1] ?? 0]
      )
    );
    setResult(null);
  };

  const addVector = () => {
    setVectors((prev) => [...prev, dim === 3 ? [0, 0, 1] : [0, 1]]);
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
          ? v.map((c, j) => (j === cIdx ? (Number.isFinite(num) ? num : 0) : c))
          : v
      )
    );
  };

  const runAnalysis = async (customVectors = vectors) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.analyzeIndependence({ vectors: customVectors });
      setResult(data);
    } catch (err) {
      setError(err.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const loadPreset = (newDim, presetVecs) => {
    setDim(newDim);
    setVectors(presetVecs);
    runAnalysis(presetVecs);
  };

  useEffect(() => {
    runAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <GitBranch className="w-4 h-4" />
            Feature 2 • Group Member 2
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Linear Independence Analyzer
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => loadPreset(2, [[1, 0], [0, 1]])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
          >
            <Sparkles className="w-3.5 h-3.5" />
            2D Independent
          </button>
          <button
            type="button"
            onClick={() => loadPreset(2, [[1, 0], [0, 1], [1, 1]])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Rectangular 2×3 Dependent
          </button>
          <button
            type="button"
            onClick={() => loadPreset(3, [[1, 0, 2], [0, 1, -1]])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Rectangular 3×2 Independent
          </button>
          <button
            type="button"
            onClick={() => loadPreset(2, [[2, 3], [0, 0]])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Zero Vector Case
          </button>
        </div>
      </div>

      <EducationalPanel
        concept="Linear independence checks whether every vector in a set adds a genuinely new direction, or if at least one vector is redundant."
        definition="Vectors v₁, ..., vₙ are linearly independent if c₁v₁ + ... + cₙvₙ = 0 holds only when c₁ = ... = cₙ = 0."
        formula="rank(A) = n  ⇒  Independent   |   rank(A) < n  ⇒  Dependent"
        example="(1, 0) and (0, 1) have rank 2 = 2 vectors (Independent). Adding (1, 1) yields a 2×3 matrix of rank 2 < 3 (Dependent)."
        application="Used in solving linear systems, avoiding multicollinearity in regression, and verifying non-redundant control axes in robotics."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input panel */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {[2, 3].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => switchDim(d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    dim === d
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  R^{d}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={addVector}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Vector
            </button>
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {vectors.map((vec, vIdx) => (
              <div
                key={vIdx}
                className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40"
              >
                <span className="font-mono font-bold text-xs w-7 text-slate-600 dark:text-slate-300">
                  v{vIdx + 1}
                </span>
                <div className={`flex-1 grid gap-2 ${dim === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                  {vec.slice(0, dim).map((val, cIdx) => (
                    <input
                      key={cIdx}
                      type="number"
                      step="0.5"
                      value={val}
                      onChange={(e) => updateCoord(vIdx, cIdx, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  ))}
                </div>
                {vectors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeVector(vIdx)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => runAnalysis()}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors shadow-sm disabled:opacity-60"
          >
            <Play className="w-4 h-4" />
            {loading ? 'Analyzing...' : 'Analyze Linear Independence'}
          </button>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
              {error}
            </div>
          )}
        </div>

        {/* Results */}
        <div className="lg:col-span-7 space-y-4">
          {!result ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500 dark:text-slate-400 text-sm">
              Enter your vectors and click <strong>Analyze Linear Independence</strong> (or choose a preset above) to inspect the matrix, rank, and redundancy analysis.
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
              {/* Status Banner */}
              <div
                className={`flex items-start gap-3 p-4 rounded-xl border ${
                  result.is_independent
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                }`}
              >
                {result.is_independent ? (
                  <CheckCircle2 className="w-6 h-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-6 h-6 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <div>
                  <div className="font-bold text-lg">{result.status}</div>
                  <p className="text-sm mt-1 leading-relaxed">{result.explanation}</p>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-xs text-slate-500">Matrix Shape</div>
                  <div className="font-mono font-bold text-base mt-0.5">
                    {result.matrix_shape[0]} × {result.matrix_shape[1]}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-xs text-slate-500">Matrix Rank</div>
                  <div className="font-mono font-bold text-base mt-0.5 text-indigo-600 dark:text-indigo-400">
                    {result.rank}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-xs text-slate-500">Vectors Count</div>
                  <div className="font-mono font-bold text-base mt-0.5">{result.num_vectors}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-xs text-slate-500">Tolerance</div>
                  <div className="font-mono font-bold text-xs mt-1">{result.tolerance_used.toExponential(2)}</div>
                </div>
              </div>

              <MatrixDisplay
                matrix={result.matrix}
                columnLabels={result.input_vectors.map((v) => v.label)}
                title="Column Matrix Representation A"
              />

              {result.redundant_vectors.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Identified Redundant Vectors
                  </h3>
                  {result.redundant_vectors.map((r) => (
                    <div
                      key={r.index}
                      className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-sm"
                    >
                      <div className="font-mono font-semibold text-rose-700 dark:text-rose-300">
                        {r.combination || r.label}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{r.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
