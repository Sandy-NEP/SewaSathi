import React from 'react';
import { Button } from './Button.jsx';
import { PackageOpen } from 'lucide-react';
import { cn } from '../../utils/helpers.js';

export const EmptyState = ({
  icon: Icon = PackageOpen,
  title = 'No items found',
  description = 'There are no records matching your current filter or request.',
  actionLabel,
  onAction,
  className,
}) => {
  return (
    <div className={cn('text-center py-12 px-4 rounded-2xl bg-white border border-slate-100 shadow-sm my-4', className)}>
      <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
