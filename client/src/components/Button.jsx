import React from 'react';
import Spinner from './Spinner.jsx';

/**
 * Reusable Button component configured for theme styling.
 */
const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  loading = false,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl border transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variants = {
    primary: 'bg-brand-500 hover:bg-brand-600 text-white border-brand-500 focus:ring-brand-500',
    secondary: 'bg-white hover:bg-slate-50 text-brand-500 border-brand-500 focus:ring-brand-500',
    danger: 'bg-red-600 hover:bg-red-700 text-white border-red-600 focus:ring-red-600',
    outline: 'bg-transparent hover:bg-slate-100 text-slate-700 border-slate-300 focus:ring-slate-500',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      type={type}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${
        disabled || loading ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Spinner size="sm" className="mr-2" />}
      <span className="inline-flex items-center gap-2">{children}</span>
    </button>
  );
};

export default Button;
