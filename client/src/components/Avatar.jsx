import React from 'react';

/**
 * Reusable Avatar component for profile pictures.
 * Falls back to name initials if profile image is not available.
 */
const Avatar = ({
  src,
  name = '',
  size = 'md',
  className = '',
}) => {
  const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';
  const imgUrl = src ? (src.startsWith('http') ? src : `${serverUrl}${src}`) : null;

  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl',
  };

  const getInitials = (fullName) => {
    if (!fullName) return 'U';
    return fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return imgUrl ? (
    <img
      src={imgUrl}
      alt={name || 'User Avatar'}
      className={`rounded-full object-cover border border-slate-200 ${sizeClasses[size]} ${className}`}
      onError={(e) => {
        // Handle image load error, fallback to initial letter
        e.target.style.display = 'none';
        e.target.nextSibling.style.display = 'flex';
      }}
    />
  ) : (
    <div
      className={`flex items-center justify-center rounded-full font-bold bg-brand-100 text-brand-600 border border-brand-200 uppercase ${sizeClasses[size]} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
