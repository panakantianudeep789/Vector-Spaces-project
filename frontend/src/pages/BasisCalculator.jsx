import { useEffect, useMemo, useState } from 'react';
import { Check, Layers, Play, Plus, Sparkles, Trash2, XCircle } from 'lucide-react';
import { api } from '../api/client';
import EducationalPanel from '../components/EducationalPanel';
import MatrixDisplay from '../components/MatrixDisplay';
import PlotlyChart from '../components/PlotlyChart';

export default function BasisCalculator() {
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
    setVectors((prev) => [...prev, dim === 3 ? [1, 0, 1] : [1, 1]]);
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

  const runCalc = async (customVecs = vectors) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.calculateBasis({ vectors: customVecs });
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
    runCalc(presetVecs);
  };

  useEffect(() => {
    runCalc();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { plotData, plotLayout } = useMemo(() => {
    if (!result) return { plotData: [], plotLayout: {} };

    const basisLabels = new Set(result.basis_vectors.map((b) => b.label));
    if (result.ambient_dimension === 2) {
      const traces = result.input_vectors.map((v) => {
        const isBasis = basisLabels.has(v.label);
        return {
          type: 'scatter',
          mode: 'lines+markers+text',
          name: `${v.label} ${v.formatted} (${isBasis ? 'Basis' : 'Redundant'})`,
          x: [0, v.coordinates[0]],
          y: [0, v.coordinates[1]],
          text: ['', v.label],
          textposition: 'top center',
          line: {
            color: isBasis ? '#7c3aed' : '#94a3b8',
            width: isBasis ? 3.5 : 2,
            dash: isBasis ? 'solid' : 'dot',
          },
          marker: { size: [4, 9], color: isBasis ? '#7c3aed' : '#94a3b8' },
        };
      });

      return {
        plotData: traces,
        plotLayout: {
          title: '2D Basis vs Redundant Vectors',
          xaxis: { title: 'X', scaleanchor: 'y', scaleratio: 1 },
          yaxis: { title: 'Y' },
          legend: { orientation: 'h', y: -0.2 },
        },
      };
    }

    const traces = result.input_vectors.map((v) => {
      const isBasis = basisLabels.has(v.label);
      return {
        type: 'scatter3d',
        mode: 'lines+markers+text',
        name: `${v.label} ${v.formatted} (${isBasis ? 'Basis' : 'Redundant'})`,
        x: [0, v.coordinates[0]],
        y: [0, v.coordinates[1]],
        z: [0, v.coordinates[2]],
        text: ['', v.label],
        line: {
          color: isBasis ? '#7c3aed' : '#94a3b8',
          width: isBasis ? 6 : 3,
          dash: isBasis ? 'solid' : 'dot',
        },
        marker: { size: [2, 5], color: isBasis ? '#7c3aed' : '#94a3b8' },
      };
    });

    return {
      plotData: traces,
      plotLayout: {
        title: '3D Basis vs Redundant Vectors',
        scene: { xaxis: { title: 'X' }, yaxis: { title: 'Y' }, zaxis: { title: 'Z' } },
        legend: { orientation: 'h', y: -0.1 },
      },
    };
  }, [result]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            <Layers className="w-4 h-4" />
            Feature 3 • Group Member 3
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Basis &amp; Dimension Calculator
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => loadPreset(2, [[1, 0], [0, 1], [1, 1]])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300"
          >
            <Sparkles className="w-3.5 h-3.5" />
            2D Redundant Example
          </button>
          <button
            type="button"
            onClick={() => loadPreset(3, [[1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1]])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
          >
            <Sparkles className="w-3.5 h-3.5" />
            3D Span (Dim 3)
          </button>
          <button
            type="button"
            onClick={() => loadPreset(3, [[1, 2, 1], [2, 4, 2], [-1, -2, -1]])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
          >
            <Sparkles className="w-3.5 h-3.5" />
            1D Line in R³
          </button>
        </div>
      </div>

      <EducationalPanel
        concept="A basis is a minimal generating set for a vector space or subspace: it spans the space without any redundant vectors."
        definition="A set B = {b₁, ..., bₖ} is a basis for subspace V if B is linearly independent and Span(B) = V. The dimension dim(V) is k."
        formula="dim(Span(v₁, ..., vₙ)) = rank(A) = |Basis|"
        example="For v₁=(1,0), v₂=(0,1), v₃=(1,1), a valid basis is {v₁, v₂} with dimension 2, because v₃ = v₁ + v₂."
        application="Used in principal component analysis (PCA), signal compression, 3D coordinate frames, and solving underdetermined systems."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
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
                      ? 'bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-300 shadow-xs'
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
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Vector
            </button>
          </div>

          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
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
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500"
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
            onClick={() => runCalc()}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-colors shadow-sm disabled:opacity-60"
          >
            <Play className="w-4 h-4" />
            {loading ? 'Calculating...' : 'Calculate Basis & Dimension'}
          </button>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
              {error}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {!result ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500 dark:text-slate-400 text-sm">
              Click <strong>Calculate Basis &amp; Dimension</strong> or select a preset to compute the span dimension, original-column basis, and step-by-step explanation.
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800">
                    <div className="text-xs text-violet-700 dark:text-violet-300 font-medium">
                      Dimension of Span
                    </div>
                    <div className="text-2xl font-extrabold font-mono text-violet-700 dark:text-violet-300 mt-0.5">
                      {result.dimension}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-xs text-slate-500">Basis Vectors</div>
                    <div className="text-lg font-bold font-mono mt-0.5">
                      {result.basis_vectors.length}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-xs text-slate-500">Redundant Vectors</div>
                    <div className="text-lg font-bold font-mono mt-0.5">
                      {result.redundant_vectors.length}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {result.explanation}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Selected Basis (Original Vectors)
                    </div>
                    {result.basis_vectors.length === 0 ? (
                      <div className="text-xs text-slate-500 italic">Empty basis {'{}'}</div>
                    ) : (
                      result.basis_vectors.map((b) => (
                        <div
                          key={b.index}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-sm font-mono"
                        >
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-bold">{b.label}</span>
                          <span>= {b.formatted}</span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      Redundant Vectors
                    </div>
                    {result.redundant_vectors.length === 0 ? (
                      <div className="text-xs text-slate-500 italic">None — all vectors are independent.</div>
                    ) : (
                      result.redundant_vectors.map((r) => (
                        <div
                          key={r.index}
                          className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs"
                        >
                          <div className="flex items-center gap-1.5 font-mono font-bold text-amber-800 dark:text-amber-300">
                            <XCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{r.combination || r.label}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <MatrixDisplay
                  matrix={result.matrix}
                  columnLabels={result.input_vectors.map((v) => v.label)}
                  title="Constructed Column Matrix A"
                />

                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Step-by-Step Explanation
                  </div>
                  {result.steps.map((step, i) => (
                    <div key={i} className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {step}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                <PlotlyChart data={plotData} layout={plotLayout} className="w-full h-[380px]" />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
