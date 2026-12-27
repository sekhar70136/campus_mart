import React from 'react';

/**
 * Reusable Input component integrated with React Hook Form refs.
 */
const Input = React.forwardRef(({
  label,
  type = 'text',
  error,
  placeholder = '',
  className = '',
  required = false,
  ...props
}, ref) => {
  return (
    <div className={`flex flex-col space-y-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={props.id || props.name} className="text-sm font-semibold text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        id={props.id || props.name}
        required={required}
        type={type}
        ref={ref}
        placeholder={placeholder}
        className={`px-4 py-3 text-sm bg-white border rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition duration-150 ${
          error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-slate-300'
        }`}
        {...props}
      />
      {error && (
        <span className="text-xs text-red-500 font-medium">
          {error.message || error}
        </span>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
