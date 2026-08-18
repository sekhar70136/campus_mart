import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import Button from '../components/Button.jsx';

/**
 * Reusable 404 NotFound page.
 */
const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-5 max-w-md mx-auto">
      <div className="p-4 bg-brand-50 text-brand-500 rounded-full border border-brand-100 shadow-sm animate-pulse">
        <HelpCircle className="w-12 h-12" />
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-extrabold text-slate-800">Page Not Found</h2>
        <p className="text-sm text-slate-500">
          The page you are looking for does not exist, has been removed, or is temporarily unavailable.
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

export default NotFoundPage;
