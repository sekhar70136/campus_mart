import React from 'react';
import { Outlet, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Authentication layout container for guest access endpoints.
 * Redirects logged-in users back to the dashboard.
 */
const AuthLayout = () => {
  const { user } = useAuth();

  // If user is already authenticated, redirect to browse products
  if (user) {
    return <Navigate to="/products" replace />;
  }

  return (
    <div className="min-h-screen bg-brand-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-block text-3xl font-extrabold tracking-wider text-brand-500 hover:text-brand-600 transition">
          CAMPUS<span className="text-accent-blue font-black">MART</span>
        </Link>
        <p className="mt-2 text-xs font-semibold text-slate-500 uppercase tracking-widest">
          Campus Trading simplified
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-lg rounded-lg border border-slate-100 sm:px-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
