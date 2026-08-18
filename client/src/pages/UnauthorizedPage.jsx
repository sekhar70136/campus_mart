import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Button from '../components/Button.jsx';

/**
 * Reusable Unauthorized access page.
 */
const UnauthorizedPage = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-5 max-w-md mx-auto">
      <div className="p-4 bg-red-50 text-red-600 rounded-full border border-red-100 shadow-sm animate-bounce">
        <ShieldAlert className="w-12 h-12" />
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-extrabold text-slate-800">Access Denied</h2>
        <p className="text-sm text-slate-500">
          You do not have the required permissions to view this resource. Please make sure you are logged in under the correct credentials.
        </p>
      </div>
      <Link to="/products" className="pt-2">
        <Button variant="primary" size="md">
          Go to Browse Products
        </Button>
      </Link>
    </div>
  );
};

export default UnauthorizedPage;
