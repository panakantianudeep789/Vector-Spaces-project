import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Globe, Lightbulb, Sigma } from 'lucide-react';

export default function EducationalPanel({
  concept,
  definition,
  formula,
  example,
  application,
}) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden transition-all">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-3.5 text-left bg-slate-50/80 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
            Concept Guide &amp; Mathematical Foundations
          </span>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        )}
      </button>

      {open && (
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50">
            <div className="flex items-center gap-1.5 font-semibold text-indigo-700 dark:text-indigo-300 mb-1">
              <Lightbulb className="w-4 h-4" />
              What is this concept?
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{concept}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200 mb-1">
              <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              Mathematical Definition
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{definition}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-violet-50/60 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900/50">
            <div className="flex items-center gap-1.5 font-semibold text-violet-700 dark:text-violet-300 mb-1">
              <Sigma className="w-4 h-4" />
              Key Formula
            </div>
            <p className="font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200 bg-white/70 dark:bg-slate-900/70 px-2.5 py-1.5 rounded-lg border border-violet-200/70 dark:border-violet-800/50">
              {formula}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 md:col-span-1 lg:col-span-1">
            <div className="font-semibold text-emerald-700 dark:text-emerald-300 mb-1">
              Simple Example
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{example}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50 md:col-span-1 lg:col-span-2">
            <div className="flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-300 mb-1">
              <Globe className="w-4 h-4" />
              Real-World Application
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{application}</p>
          </div>
        </div>
      )}
    </div>
  );
}
