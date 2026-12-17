import { useMemo, useState } from 'react';
import { Palette, RotateCcw } from 'lucide-react';
import EducationalPanel from '../components/EducationalPanel';
import PlotlyChart from '../components/PlotlyChart';

const PRESETS = [
  { name: 'Pure Red', r: 255, g: 0, b: 0 },
  { name: 'Pure Green', r: 0, g: 255, b: 0 },
  { name: 'Pure Blue', r: 0, g: 0, b: 255 },
  { name: 'Sunset Orange', r: 255, g: 100, b: 50 },
  { name: 'Cyan', r: 0, g: 255, b: 255 },
  { name: 'Magenta', r: 255, g: 0, b: 255 },
  { name: 'Yellow', r: 255, g: 255, b: 0 },
  { name: 'White', r: 255, g: 255, b: 255 },
  { name: 'Black', r: 0, g: 0, b: 0 },
];

export default function RgbSimulator() {
  const [r, setR] = useState(255);
  const [g, setG] = useState(100);
  const [b, setB] = useState(50);

  const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;

  const reset = () => {
    setR(0);
    setG(0);
    setB(0);
  };

  const { plotData, plotLayout } = useMemo(() => {
    const traces = [
      {
        type: 'scatter3d',
        mode: 'lines+markers+text',
        name: 'R Basis (1,0,0)',
        x: [0, 255],
        y: [0, 0],
        z: [0, 0],
        text: ['', 'R'],
        line: { color: '#ef4444', width: 4 },
        marker: { size: 4, color: '#ef4444' },
      },
      {
        type: 'scatter3d',
        mode: 'lines+markers+text',
        name: 'G Basis (0,1,0)',
        x: [0, 0],
        y: [0, 255],
        z: [0, 0],
        text: ['', 'G'],
        line: { color: '#22c55e', width: 4 },
        marker: { size: 4, color: '#22c55e' },
      },
      {
        type: 'scatter3d',
        mode: 'lines+markers+text',
        name: 'B Basis (0,0,1)',
        x: [0, 0],
        y: [0, 0],
        z: [0, 255],
        text: ['', 'B'],
        line: { color: '#3b82f6', width: 4 },
        marker: { size: 4, color: '#3b82f6' },
      },
      {
        type: 'scatter3d',
        mode: 'lines+markers+text',
        name: `Color C(${r}, ${g}, ${b})`,
        x: [0, r],
        y: [0, g],
        z: [0, b],
        text: ['', `C(${r},${g},${b})`],
        line: { color: hex === '#FFFFFF' ? '#94a3b8' : hex, width: 7 },
        marker: { size: [3, 9], color: hex === '#FFFFFF' ? '#94a3b8' : hex },
      },
    ];

    return {
      plotData: traces,
      plotLayout: {
        title: '3D RGB Color Cube Vector Representation',
        scene: {
          xaxis: { title: 'Red (0–255)', range: [0, 265] },
          yaxis: { title: 'Green (0–255)', range: [0, 265] },
          zaxis: { title: 'Blue (0–255)', range: [0, 265] },
        },
        showlegend: true,
        legend: { orientation: 'h', y: -0.1 },
      },
    };
  }, [r, g, b, hex]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            <Palette className="w-4 h-4" />
            Feature 4 • Group Member 4
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            RGB Color Space Simulator
          </h1>
        </div>

        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset to Black (0, 0, 0)
        </button>
      </div>

      <EducationalPanel
        concept="Every digital RGB color is a linear combination of three standard basis vectors representing Red, Green, and Blue light."
        definition="With standard basis R=(1,0,0), G=(0,1,0), B=(0,0,1) in R³, any color vector C is formed by scaling each basis direction."
        formula="C = r(1,0,0) + g(0,1,0) + b(0,0,1) = (r, g, b)"
        example="RGB(255, 100, 50) = 255(1,0,0) + 100(0,1,0) + 50(0,0,1)."
        application="Used in OLED/LCD displays, computer graphics shaders, digital image matrices, and color-space conversions."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          {/* Preview Box */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <div
              className="w-full h-44 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-inner transition-colors duration-150 flex items-end justify-between p-4"
              style={{ backgroundColor: `rgb(${r}, ${g}, ${b})` }}
            >
              <span className="px-3 py-1 rounded-lg bg-black/55 backdrop-blur-xs text-white font-mono text-xs font-semibold">
                RGB({r}, {g}, {b})
              </span>
              <span className="px-3 py-1 rounded-lg bg-black/55 backdrop-blur-xs text-white font-mono text-xs font-semibold">
                {hex}
              </span>
            </div>

            {/* Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-rose-600 dark:text-rose-400">Red (r)</span>
                  <span className="font-mono">{r}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="255"
                  value={r}
                  onChange={(e) => setR(Number(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-emerald-600 dark:text-emerald-400">Green (g)</span>
                  <span className="font-mono">{g}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="255"
                  value={g}
                  onChange={(e) => setG(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-blue-600 dark:text-blue-400">Blue (b)</span>
                  <span className="font-mono">{b}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="255"
                  value={b}
                  onChange={(e) => setB(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Dynamic Equation */}
            <div className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs sm:text-sm space-y-1 overflow-x-auto">
              <div className="text-slate-400 text-[11px]">Live Linear Combination:</div>
              <div>
                C = <span className="text-rose-400">{r}</span>(1,0,0) +{' '}
                <span className="text-emerald-400">{g}</span>(0,1,0) +{' '}
                <span className="text-blue-400">{b}</span>(0,0,1)
              </div>
              <div className="text-indigo-300 font-bold">
                C = ({r}, {g}, {b})
              </div>
            </div>

            {/* Presets */}
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Preset Colors
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setR(p.r);
                      setG(p.g);
                      setB(p.b);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600"
                      style={{ backgroundColor: `rgb(${p.r},${p.g},${p.b})` }}
                    />
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong>Mathematical Accuracy Note:</strong> In 8-bit digital RGB displays, coordinates are restricted to the bounded cube [0, 255]³, whereas the underlying 3D real vector space R³ is unbounded and allows negative or arbitrarily large scalars.
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm h-full min-h-[480px]">
            <PlotlyChart data={plotData} layout={plotLayout} className="w-full h-[500px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
