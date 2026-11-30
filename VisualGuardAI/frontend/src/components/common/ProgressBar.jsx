import React from 'react';

export default function ProgressBar({
  progress = 0,
  label = '',
  status = 'default', // 'default' | 'success' | 'danger'
  showPercent = true,
  size = 'md', // 'sm' | 'md' | 'lg'
  className = '',
}) {
  const clamped = Math.min(100, Math.max(0, progress));

  const barColors = {
    default: 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-sm shadow-indigo-500/20',
    success: 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-sm shadow-emerald-500/20',
    danger: 'bg-gradient-to-r from-rose-500 to-red-600 shadow-sm shadow-rose-500/20',
  };

  const heightStyles = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-3.5',
  };

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {(label || showPercent) && (
        <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
          <span className="truncate pr-2">{label}</span>
          {showPercent && (
            <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded text-[11px] border border-slate-200">
              {clamped.toFixed(0)}%
            </span>
          )}
        </div>
      )}
      <div className={`w-full bg-slate-100 rounded-full ${heightStyles[size] || heightStyles.md} overflow-hidden border border-slate-200/80 p-0.5`}>
        <div
          className={`h-full transition-all duration-300 rounded-full ${barColors[status] || barColors.default}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
