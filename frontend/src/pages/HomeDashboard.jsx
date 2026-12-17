import {
  Activity,
  ArrowRight,
  Compass,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Monitor,
  Palette,
  Sparkles,
  Users,
} from 'lucide-react';

const FEATURES = [
  {
    id: 'playground',
    member: 'Group Member 1',
    title: 'Interactive Vector Playground',
    description:
      'Visualize 2D and 3D vectors, perform vector addition and scalar multiplication, and explore linear combinations with live sliders.',
    icon: Compass,
    accent: 'from-indigo-500 to-blue-600',
    concepts: ['Vector Addition', 'Scalar Multiplication', 'Linear Combinations', '2D & 3D Geometry'],
  },
  {
    id: 'independence',
    member: 'Group Member 2',
    title: 'Linear Independence Analyzer',
    description:
      'Convert vector sets into matrices, compute numerical rank with NumPy SVD, and identify redundant vectors in rectangular systems.',
    icon: GitBranch,
    accent: 'from-emerald-500 to-teal-600',
    concepts: ['Linear Independence', 'Matrix Rank', 'Homogeneous Equations', 'Redundancy'],
  },
  {
    id: 'basis',
    member: 'Group Member 3',
    title: 'Basis & Dimension Calculator',
    description:
      'Extract an original-column basis for the span of input vectors, calculate subspace dimension, and inspect step-by-step derivations.',
    icon: Layers,
    accent: 'from-violet-500 to-purple-600',
    concepts: ['Span & Subspace', 'Basis Selection', 'Dimension', 'Orthogonalization'],
  },
  {
    id: 'rgb',
    member: 'Group Member 4',
    title: 'RGB Color Space Simulator',
    description:
      'Discover how digital colors are formed as linear combinations of standard basis vectors R, G, and B in 3D space.',
    icon: Palette,
    accent: 'from-rose-500 to-orange-500',
    concepts: ['Standard Basis', '3D Coordinates', 'Bounded Subsets', 'Digital Graphics'],
  },
  {
    id: 'sensor',
    member: 'Group Member 5',
    title: 'Sensor Data Analyzer',
    description:
      'Upload CSV sensor datasets, construct feature matrices with Pandas, and detect redundant sensor channels using matrix rank.',
    icon: Activity,
    accent: 'from-amber-500 to-yellow-600',
    concepts: ['Column Space', 'Feature Independence', 'Data Scaling', 'Dimensionality'],
  },
];

const APPLICATIONS = [
  {
    title: 'Computer Science & Algorithms',
    icon: Cpu,
    text: 'Vector spaces underpin search engines, error-correcting codes, graph embeddings, and cryptographic lattices.',
  },
  {
    title: 'Computer Graphics & Vision',
    icon: Monitor,
    text: '3D transformations, camera projections, lighting models, and RGB color spaces all operate through linear combinations and basis changes.',
  },
  {
    title: 'Machine Learning & AI',
    icon: Sparkles,
    text: 'Feature vectors, word embeddings, neural network layers, and PCA dimensionality reduction rely directly on span, rank, and basis.',
  },
  {
    title: 'Data & Sensor Analysis',
    icon: Database,
    text: 'Matrix rank detects correlated or redundant sensor channels, helping engineers compress telemetry and avoid multicollinearity.',
  },
];

export default function HomeDashboard({ onNavigate }) {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-600 p-7 sm:p-10 text-white shadow-xl shadow-indigo-600/15">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-semibold tracking-wide uppercase border border-white/20">
            <span>BTech Computer Science • Module 2</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            VectorSpace Studio
          </h1>
          <p className="text-base sm:text-lg text-indigo-100 leading-relaxed">
            Explore Vector Spaces, Discover Linear Independence, and Understand Basis and Dimension Through Interactive Mathematics.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('playground')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 font-semibold text-sm hover:bg-indigo-50 transition-all shadow-md hover:-translate-y-0.5"
            >
              Launch Vector Playground
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-all border border-white/20"
            >
              Project Overview
            </button>
          </div>

          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {[
              { label: 'Interactive Modules', value: '5 Features' },
              { label: 'Graphing Engine', value: '2D & 3D Plotly' },
              { label: 'Math Backend', value: 'NumPy SVD' },
              { label: 'Telemetry Engine', value: 'Pandas CSV' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="px-3 py-2 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15"
              >
                <div className="text-indigo-100/80 text-[11px]">{stat.label}</div>
                <div className="font-bold text-sm mt-0.5">{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute -right-16 -bottom-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      </section>

      {/* Five Feature Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Interactive Learning Modules
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Five integrated modules powered by FastAPI, NumPy, Pandas, and interactive Plotly graphs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br ${feat.accent} flex items-center justify-center text-white shadow-md`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {feat.member}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {feat.concepts.map((c) => (
                      <span
                        key={c}
                        className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/50"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(feat.id)}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors"
                >
                  Open Feature
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Importance of Vector Spaces */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Why Vector Spaces Matter in Computing
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Module 2 concepts—vector spaces, linear independence, basis, and dimension—form the mathematical backbone of modern software engineering.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {APPLICATIONS.map((app) => {
            const Icon = app.icon;
            return (
              <div
                key={app.title}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2"
              >
                <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                  {app.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {app.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Group Member Contribution */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Group Member Contributions
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {FEATURES.map((feat) => (
            <div
              key={feat.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
            >
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                {feat.member}
              </div>
              <div className="mt-1 font-semibold text-sm text-slate-900 dark:text-white">
                {feat.title}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
