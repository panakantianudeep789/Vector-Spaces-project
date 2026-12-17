export default function MatrixDisplay({ matrix, columnLabels = [], title = 'Matrix A' }) {
  if (!matrix || matrix.length === 0) return null;

  return (
    <div className="inline-block">
      <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">{title}</div>
      {columnLabels.length > 0 && (
        <div
          className="grid gap-2 px-3 mb-1 text-center text-[11px] font-semibold text-indigo-600 dark:text-indigo-400"
          style={{ gridTemplateColumns: `repeat(${matrix[0].length}, minmax(44px, 1fr))` }}
        >
          {columnLabels.map((lbl, idx) => (
            <span key={idx}>{lbl}</span>
          ))}
        </div>
      )}
      <div className="relative inline-flex items-stretch px-3.5 py-2.5 bg-slate-50/80 dark:bg-slate-800/50 rounded-md">
        <span className="w-2 border-t-2 border-b-2 border-l-2 border-slate-700 dark:border-slate-300 rounded-l-xs mr-1.5" />
        <div
          className="grid gap-x-4 gap-y-1.5 text-center font-mono text-sm py-0.5"
          style={{ gridTemplateColumns: `repeat(${matrix[0].length}, minmax(44px, 1fr))` }}
        >
          {matrix.map((row, rIdx) =>
            row.map((val, cIdx) => (
              <span key={`${rIdx}-${cIdx}`} className="text-slate-800 dark:text-slate-100 font-medium">
                {Number.isInteger(val) ? val : Number(val.toFixed(3))}
              </span>
            ))
          )}
        </div>
        <span className="w-2 border-t-2 border-b-2 border-r-2 border-slate-700 dark:border-slate-300 rounded-r-xs ml-1.5" />
      </div>
    </div>
  );
}
