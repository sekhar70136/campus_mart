import React from 'react';

/**
 * Reusable inline spinner component for button states.
 */
const Spinner = ({ size = 'sm', color = 'white' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-3',
  };

  const colorClasses = {
    white: 'border-white/30 border-t-white',
    brand: 'border-brand-100 border-t-brand-500',
    gray: 'border-slate-200 border-t-slate-600',
  };

  return (
    <div
      className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full animate-spin`}
      role="status"
    />
  );
};

export default Spinner;
