import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/helpers.js';

export const Loader = ({ size = 'md', message = 'Loading...', fullPage = false, className }) => {
  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const content = (
    <div className={cn('flex flex-col items-center justify-center gap-3 p-6', className)}>
      <Loader2 className={cn('animate-spin text-indigo-600', sizes[size])} />
      {message && <p className="text-sm font-medium text-slate-500">{message}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
};
