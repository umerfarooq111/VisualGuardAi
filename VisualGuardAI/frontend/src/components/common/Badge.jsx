import React from 'react';

export default function Badge({
  children,
  variant = 'default', // 'default' | 'success' | 'warning' | 'error' | 'info' | 'demo' | 'navy'
  size = 'md', // 'sm' | 'md'
  className = '',
}) {
  const baseStyles = 'inline-flex items-center font-semibold rounded-full border tracking-wide select-none';

  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5 gap-1 leading-none',
    md: 'text-xs px-2.5 py-1 gap-1.5 leading-none',
  };

  const variantStyles = {
    default: 'bg-slate-100 text-slate-700 border-slate-200/80 shadow-2xs',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-2xs',
    warning: 'bg-amber-50 text-amber-700 border-amber-200/80 shadow-2xs',
    error: 'bg-rose-50 text-rose-700 border-rose-200/80 shadow-2xs',
    info: 'bg-blue-50 text-blue-700 border-blue-200/80 shadow-2xs',
    demo: 'bg-indigo-50 text-indigo-700 border-indigo-200/80 shadow-2xs font-mono text-[10px]',
    navy: 'bg-slate-900 text-slate-200 border-slate-800 shadow-2xs',
  };

  return (
    <span className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  );
}
