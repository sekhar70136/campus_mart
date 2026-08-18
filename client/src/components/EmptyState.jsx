import React from 'react';
import { Archive } from 'lucide-react';
import Button from './Button.jsx';

/**
 * Reusable EmptyState component when lists are empty.
 */
const EmptyState = ({
  title = 'No items found',
  description = 'Try modifying your search queries or clearing filters.',
  actionText,
  onActionClick,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-200 bg-white rounded-lg space-y-4 max-w-lg mx-auto my-8">
      <div className="p-4 bg-brand-50 text-brand-500 rounded-full border border-brand-100">
        <Archive className="w-10 h-10" />
      </div>
      <div className="space-y-1">
        <h4 className="text-lg font-bold text-slate-800">{title}</h4>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
      {actionText && onActionClick && (
        <Button onClick={onActionClick} variant="primary" size="sm">
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
