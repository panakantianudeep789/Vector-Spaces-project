import { BookOpen, Code2, Cpu, Layers, Users } from 'lucide-react';

const TEAM_MODULES = [
  {
    member: 'Group Member 1',
    module: 'Interactive Vector Playground',
    scope: '2D/3D vector addition, scalar multiplication, linear combination sliders, and dynamic Plotly arrow visualization.',
  },
  {
    member: 'Group Member 2',
    module: 'Linear Independence Analyzer',
    scope: 'Column-matrix construction, NumPy SVD matrix rank, rectangular matrix support, and redundant vector detection.',
  },
  {
    member: 'Group Member 3',
    module: 'Basis & Dimension Calculator',
    scope: 'Original-column basis extraction via reorthogonalized Gram-Schmidt, span dimension, and step-by-step proofs.',
  },
  {
    member: 'Group Member 4',
    module: 'RGB Color Space Simulator',
    scope: 'Interactive R, G, B basis combination C = r(1,0,0) + g(0,1,0) + b(0,0,1), 3D color cube plot, and graphics theory.',
  },
  {
    member: 'Group Member 5',
    module: 'Sensor Data Analyzer',
    scope: 'Pandas CSV ingestion, missing-value handling, feature matrix rank, basis columns, and multi-channel telemetry charts.',
  },
];

export default function AboutProject() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
          <BookOpen className="w-3.5 h-3.5" />
          BTech Computer Science • Module 2 Project
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          About VectorSpace Studio
        </h1>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
          VectorSpace Studio is an interactive full-stack mathematics platform built to make abstract linear algebra concepts—vector spaces, linear combinations, linear independence, basis, and dimension—tangible through live numerical computation and interactive visualization.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Code2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Technology Stack
          </div>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li><strong className="text-slate-800 dark:text-slate-200">Frontend:</strong> React.js, Vite, Tailwind CSS, Plotly.js, Lucide Icons</li>
            <li><strong className="text-slate-800 dark:text-slate-200">Backend:</strong> Python, FastAPI, Pydantic, Uvicorn</li>
            <li><strong className="text-slate-800 dark:text-slate-200">Math &amp; Data Engine:</strong> NumPy (SVD, Rank, Linear Algebra) &amp; Pandas (CSV &amp; Telemetry)</li>
            <li><strong className="text-slate-800 dark:text-slate-200">Architecture:</strong> Modular REST API with reusable Python math modules</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Cpu className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Numerical Accuracy &amp; Design
          </div>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li>All calculations run dynamically on the Python backend using NumPy—no hardcoded outputs.</li>
            <li>Matrix rank uses singular value decomposition (SVD) with scale-aware numerical tolerance.</li>
            <li>Rectangular matrices (M × N where M ≠ N) are handled accurately across all analyzers.</li>
            <li>Original-column basis selection ensures basis vectors come directly from user input.</li>
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
          <Users className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          Five-Member Module Breakdown
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TEAM_MODULES.map((item) => (
            <div
              key={item.member}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">
                <Layers className="w-3.5 h-3.5" />
                {item.member}
              </div>
              <div className="font-semibold text-slate-900 dark:text-white text-sm">
                {item.module}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.scope}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
