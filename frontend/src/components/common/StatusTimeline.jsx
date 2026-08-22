import React from 'react';
import { CheckCircle2, Clock, Play, Check, XCircle } from 'lucide-react';
import { cn } from '../../utils/helpers.js';

export const StatusTimeline = ({ status = 'pending', className }) => {
  const steps = [
    { key: 'pending', label: 'Requested', icon: Clock },
    { key: 'accepted', label: 'Accepted', icon: CheckCircle2 },
    { key: 'in_progress', label: 'In Progress', icon: Play },
    { key: 'completed', label: 'Completed', icon: Check },
  ];

  if (status === 'rejected' || status === 'cancelled') {
    return (
      <div className={cn('p-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-center gap-3', className)}>
        <XCircle className="w-6 h-6 text-rose-600 flex-shrink-0" />
        <div>
          <h4 className="text-sm font-bold text-rose-900 capitalize">Booking {status}</h4>
          <p className="text-xs text-rose-700">This service booking was {status}.</p>
        </div>
      </div>
    );
  }

  const getStepStatus = (stepKey) => {
    const order = ['pending', 'accepted', 'in_progress', 'completed'];
    const currentIndex = order.indexOf(status);
    const stepIndex = order.indexOf(stepKey);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className={cn('w-full py-4', className)}>
      <div className="relative flex items-center justify-between">
        {/* Connecting line */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 -z-0" />

        {steps.map((step, idx) => {
          const stepState = getStepStatus(step.key);
          const Icon = step.icon;

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center">
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 shadow-sm border-2',
                  stepState === 'completed' && 'bg-emerald-600 text-white border-emerald-600',
                  stepState === 'current' && 'bg-indigo-600 text-white border-indigo-600 ring-4 ring-indigo-100 scale-110',
                  stepState === 'upcoming' && 'bg-white text-slate-400 border-slate-300'
                )}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span
                className={cn(
                  'mt-2 text-xs font-semibold whitespace-nowrap',
                  stepState === 'current' ? 'text-indigo-600' : 'text-slate-500'
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
