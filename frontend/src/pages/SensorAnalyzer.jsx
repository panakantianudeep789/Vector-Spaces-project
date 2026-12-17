import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Database,
  Play,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { api } from '../api/client';
import EducationalPanel from '../components/EducationalPanel';
import PlotlyChart from '../components/PlotlyChart';

export default function SensorAnalyzer() {
  const [dataset, setDataset] = useState(null);
  const [selectedCols, setSelectedCols] = useState([]);
  const [standardize, setStandardize] = useState(false);
  const [chartType, setChartType] = useState('line');
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sourceName, setSourceName] = useState('Built-in Sample Sensor Dataset');

  const loadSample = async () => {
    setError('');
    setLoading(true);
    try {
      const preview = await api.getSampleSensorData();
      setDataset(preview);
      setSelectedCols(preview.numeric_columns);
      setSourceName('Built-in Sample Sensor Dataset');
      const res = await api.analyzeSensorData({
        selected_columns: preview.numeric_columns,
        standardize: false,
      });
      setAnalysis(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSample();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const preview = await api.uploadSensorCsv(file);
      setDataset(preview);
      setSelectedCols(preview.numeric_columns);
      setSourceName(file.name);
      if (preview.numeric_columns.length > 0) {
        const res = await api.analyzeSensorData({
          selected_columns: preview.numeric_columns,
          standardize,
          rows: preview.rows,
        });
        setAnalysis(res);
      } else {
        setAnalysis(null);
        setError('Uploaded CSV has no numerical columns to analyze.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const toggleCol = (col) => {
    setSelectedCols((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const runAnalysis = async () => {
    if (selectedCols.length === 0) {
      setError('Select at least one numerical column to analyze.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.analyzeSensorData({
        selected_columns: selectedCols,
        standardize,
        rows: sourceName === 'Built-in Sample Sensor Dataset' ? null : dataset?.rows,
      });
      setAnalysis(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const { plotData, plotLayout } = useMemo(() => {
    if (!analysis?.chart) return { plotData: [], plotLayout: {} };
    const { x_labels, series } = analysis.chart;
    const traces = Object.entries(series).map(([colName, values]) => ({
      type: chartType === 'bar' ? 'bar' : 'scatter',
      mode: chartType === 'line' ? 'lines+markers' : undefined,
      name: colName,
      x: x_labels,
      y: values,
    }));

    return {
      plotData: traces,
      plotLayout: {
        title: 'Selected Sensor Readings',
        barmode: chartType === 'bar' ? 'group' : undefined,
        xaxis: { title: 'Observation' },
        yaxis: { title: 'Sensor Value' },
        legend: { orientation: 'h', y: -0.22 },
      },
    };
  }, [analysis, chartType]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            <Activity className="w-4 h-4" />
            Feature 5 • Group Member 5
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Sensor Data Analyzer
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Load Sample Dataset
          </button>

          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer transition-colors shadow-sm">
            <Upload className="w-3.5 h-3.5" />
            Upload CSV
            <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </div>

      <EducationalPanel
        concept="In real-world data analysis, each sensor column of m observations is a vector in Rᵐ. Matrix rank reveals how many sensors provide independent information."
        definition="Constructing an m × k feature matrix A from k sensor columns lets us compute rank(A), a basis for the column space, and redundant channels."
        formula="dim(Col(A)) = rank(A) ≤ min(m, k)"
        example="If Sensor_Output = 2·Temperature + 0.5·Humidity + 0.2·Light_Intensity, then 5 sensor columns have rank 4, making Sensor_Output redundant."
        application="Used in IoT telemetry compression, feature selection in machine learning, PCA dimensionality reduction, and fault detection."
      />

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Column selection & controls */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Database className="w-4 h-4 text-amber-600" />
              <span className="truncate">{sourceName}</span>
            </div>

            {dataset && (
              <>
                <div className="text-xs text-slate-500">
                  {dataset.row_count} rows • {dataset.numeric_columns.length} numerical columns
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Select Numerical Features
                  </div>
                  <div className="space-y-1.5">
                    {dataset.numeric_columns.map((col) => (
                      <label
                        key={col}
                        className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer text-sm"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <input
                            type="checkbox"
                            checked={selectedCols.includes(col)}
                            onChange={() => toggleCol(col)}
                            className="rounded accent-amber-600"
                          />
                          {col}
                        </span>
                        {dataset.missing_counts?.[col] > 0 && (
                          <span className="text-[11px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            {dataset.missing_counts[col]} NaN
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 pt-1">
                  <input
                    type="checkbox"
                    checked={standardize}
                    onChange={(e) => setStandardize(e.target.checked)}
                    className="rounded accent-amber-600"
                  />
                  Standardize features (z-score scaling)
                </label>

                <button
                  type="button"
                  onClick={runAnalysis}
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm transition-colors shadow-sm disabled:opacity-60"
                >
                  <Play className="w-4 h-4" />
                  {loading ? 'Analyzing...' : 'Analyze Feature Matrix'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Results & Chart */}
        <div className="lg:col-span-8 space-y-5">
          {analysis && (
            <>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-xs text-slate-500">Data Matrix</div>
                    <div className="font-mono font-bold text-base mt-0.5">
                      {analysis.matrix_shape[0]} × {analysis.matrix_shape[1]}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40">
                    <div className="text-xs text-indigo-700 dark:text-indigo-300">Matrix Rank</div>
                    <div className="font-mono font-bold text-base mt-0.5 text-indigo-700 dark:text-indigo-300">
                      {analysis.rank}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
                    <div className="text-xs text-emerald-700 dark:text-emerald-300">Independent</div>
                    <div className="font-mono font-bold text-base mt-0.5 text-emerald-700 dark:text-emerald-300">
                      {analysis.independent_feature_count}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40">
                    <div className="text-xs text-amber-700 dark:text-amber-300">Redundant</div>
                    <div className="font-mono font-bold text-base mt-0.5 text-amber-700 dark:text-amber-300">
                      {analysis.redundant_feature_count}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {analysis.explanation}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50">
                    <div className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-300 mb-2">
                      Column-Space Basis Features
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.basis_columns.map((col) => (
                        <span
                          key={col}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
                    <div className="text-xs font-bold uppercase text-amber-700 dark:text-amber-300 mb-2">
                      Redundant Features
                    </div>
                    {analysis.redundant_features.length === 0 ? (
                      <div className="text-xs text-slate-500">None — all selected features are independent.</div>
                    ) : (
                      <div className="space-y-1.5">
                        {analysis.redundant_features.map((f) => (
                          <div key={f.label} className="text-xs font-mono text-amber-800 dark:text-amber-200">
                            {f.combination || f.label}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {analysis.column_stats?.length > 0 && (
                  <div className="overflow-x-auto pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Feature Summary &amp; Column-Space Role
                    </div>
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                          <th className="py-1.5 pr-3 font-semibold">Feature</th>
                          <th className="py-1.5 px-3 font-semibold">Mean</th>
                          <th className="py-1.5 px-3 font-semibold">Std</th>
                          <th className="py-1.5 px-3 font-semibold">Min</th>
                          <th className="py-1.5 px-3 font-semibold">Max</th>
                          <th className="py-1.5 pl-3 font-semibold">Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analysis.column_stats.map((st) => (
                          <tr key={st.column} className="border-b border-slate-100 dark:border-slate-800/60">
                            <td className="py-1.5 pr-3 font-medium">{st.column}</td>
                            <td className="py-1.5 px-3 font-mono">{st.mean}</td>
                            <td className="py-1.5 px-3 font-mono">{st.std}</td>
                            <td className="py-1.5 px-3 font-mono">{st.min}</td>
                            <td className="py-1.5 px-3 font-mono">{st.max}</td>
                            <td className="py-1.5 pl-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  st.is_basis
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                }`}
                              >
                                {st.is_basis ? 'Basis' : 'Redundant'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
                  <strong>Note on Tolerance &amp; Scaling:</strong> {analysis.scaling_note}
                  {analysis.dropped_rows > 0 && ` (${analysis.dropped_rows} row(s) with missing/non-numeric values were excluded.)`}
                </div>
              </div>

              {/* Chart */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between px-2">
                  <span className="text-sm font-bold">Sensor Telemetry Visualization</span>
                  <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                    {['line', 'bar'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setChartType(t)}
                        className={`px-3 py-1 rounded-md text-xs font-semibold capitalize ${
                          chartType === t
                            ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300 shadow-xs'
                            : 'text-slate-500'
                        }`}
                      >
                        {t} Chart
                      </button>
                    ))}
                  </div>
                </div>
                <PlotlyChart data={plotData} layout={plotLayout} className="w-full h-[360px]" />
              </div>
            </>
          )}

          {/* Dataset Table */}
          {dataset && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
              <div className="text-sm font-bold">Dataset Preview (First {Math.min(15, dataset.rows.length)} Rows)</div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      {dataset.columns.map((col) => (
                        <th key={col} className="py-2 px-3 font-semibold whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {dataset.rows.slice(0, 15).map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        {dataset.columns.map((col) => (
                          <td key={col} className="py-2 px-3 font-mono whitespace-nowrap">
                            {row[col] === null || row[col] === undefined ? (
                              <span className="text-rose-500 italic">null</span>
                            ) : (
                              String(row[col])
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
