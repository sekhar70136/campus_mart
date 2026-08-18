import React from 'react';

/**
 * Reusable Badge component for listing statuses and conditions.
 */
const Badge = ({ children, variant = 'gray', className = '' }) => {
  const variants = {
    green: 'bg-green-100 text-green-800 border-green-200',
    gray: 'bg-slate-100 text-slate-700 border-slate-200',
    blue: 'bg-blue-100 text-blue-800 border-blue-200',
    indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    orange: 'bg-orange-100 text-orange-800 border-orange-200',
    red: 'bg-red-100 text-red-800 border-red-200',
  };

  const getVariant = (text) => {
    if (!text) return variant;
    
    const formatted = text.toLowerCase().trim();
    switch (formatted) {
      case 'available':
        return 'green';
      case 'sold':
        return 'gray';
      case 'new':
        return 'blue';
      case 'like new':
        return 'indigo';
      case 'good':
        return 'orange';
      case 'fair':
        return 'red';
      default:
        return variant;
    }
  };

  const activeVariant = getVariant(typeof children === 'string' ? children : '');

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold border rounded-full ${variants[activeVariant]} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
