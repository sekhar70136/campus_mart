import React from 'react';

/**
 * Reusable TextArea component integrated with React Hook Form refs.
 */
const TextArea = React.forwardRef(({
  label,
  error,
  placeholder = '',
  rows = 4,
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
      <textarea
        id={props.id || props.name}
        required={required}
        ref={ref}
        placeholder={placeholder}
        rows={rows}
        className={`px-3 py-2 text-sm bg-white border rounded focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition duration-150 ${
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

TextArea.displayName = 'TextArea';

export default TextArea;
