import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const getPlotly = () => (typeof window !== 'undefined' ? window.Plotly : null);

export default function PlotlyChart({ data, layout = {}, config = {}, className = 'w-full h-[420px]' }) {
  const containerRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const Plotly = getPlotly();
    const el = containerRef.current;
    if (!el || !Plotly || typeof Plotly.react !== 'function') return;

    const isDark = theme === 'dark';
    const textColor = isDark ? '#e2e8f0' : '#1e293b';
    const gridColor = isDark ? '#334155' : '#e2e8f0';
    const zeroLineColor = isDark ? '#64748b' : '#94a3b8';

    const { xaxis, yaxis, scene, ...restLayout } = layout;

    const mergedLayout = {
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: isDark ? '#0b1220' : '#f8fafc',
      font: { color: textColor, family: 'Inter, system-ui, sans-serif', size: 12 },
      hoverlabel: {
        bgcolor: isDark ? '#1e293b' : '#ffffff',
        bordercolor: isDark ? '#475569' : '#cbd5e1',
        font: { color: textColor, family: 'JetBrains Mono, monospace', size: 12 },
      },
      margin: { t: 44, r: 24, b: 48, l: 50 },
      ...restLayout,
      ...(!scene
        ? {
            xaxis: {
              gridcolor: gridColor,
              zerolinecolor: zeroLineColor,
              zerolinewidth: 1.5,
              ...(xaxis || {}),
            },
            yaxis: {
              gridcolor: gridColor,
              zerolinecolor: zeroLineColor,
              zerolinewidth: 1.5,
              ...(yaxis || {}),
            },
          }
        : {
            scene: {
              bgcolor: isDark ? '#0f172a' : '#f8fafc',
              ...scene,
              xaxis: { gridcolor: gridColor, zerolinecolor: zeroLineColor, ...(scene.xaxis || {}) },
              yaxis: { gridcolor: gridColor, zerolinecolor: zeroLineColor, ...(scene.yaxis || {}) },
              zaxis: { gridcolor: gridColor, zerolinecolor: zeroLineColor, ...(scene.zaxis || {}) },
            },
          }),
    };

    const mergedConfig = {
      responsive: true,
      displaylogo: false,
      modeBarButtonsToRemove: ['lasso2d', 'select2d'],
      ...config,
    };

    Plotly.react(el, data, mergedLayout, mergedConfig);

    const handleResize = () => {
      const p = getPlotly();
      if (el && p?.Plots?.resize) p.Plots.resize(el);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data, layout, config, theme]);

  useEffect(() => {
    const el = containerRef.current;
    return () => {
      const p = getPlotly();
      if (el && p?.purge) p.purge(el);
    };
  }, []);

  return <div ref={containerRef} className={className} />;
}
