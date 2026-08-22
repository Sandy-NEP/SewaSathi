import React, { useState, useEffect } from 'react';
import {
  useGetMyAvailabilityQuery,
  useUpdateAvailabilityMutation,
} from '../redux/api/providerApi.js';
import { Button } from '../components/common/Button.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { DAYS_OF_WEEK } from '../utils/constants.js';
import { Calendar, Clock, Check, AlertCircle, Save } from 'lucide-react';

export const ManageAvailability = () => {
  const { data, isLoading, refetch } = useGetMyAvailabilityQuery();
  const [updateAvailability, { isLoading: isUpdating }] = useUpdateAvailabilityMutation();

  const [schedule, setSchedule] = useState(() =>
    DAYS_OF_WEEK.map((d) => ({
      day_of_week: d.value,
      is_available: d.value !== 6, // default available Sun-Fri, Sat off
      start_time: '08:00',
      end_time: '18:00',
    }))
  );

  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (data?.data && Array.isArray(data.data) && data.data.length > 0) {
      const mapped = DAYS_OF_WEEK.map((d) => {
        const found = data.data.find((item) => item.day_of_week === d.value);
        if (found) {
          return {
            day_of_week: d.value,
            is_available: found.is_available,
            start_time: found.start_time ? found.start_time.slice(0, 5) : '08:00',
            end_time: found.end_time ? found.end_time.slice(0, 5) : '18:00',
          };
        }
        return {
          day_of_week: d.value,
          is_available: false,
          start_time: '08:00',
          end_time: '18:00',
        };
      });
      setSchedule(mapped);
    }
  }, [data]);

  const handleToggleDay = (dayValue) => {
    setSchedule((prev) =>
      prev.map((item) =>
        item.day_of_week === dayValue ? { ...item, is_available: !item.is_available } : item
      )
    );
  };

  const handleTimeChange = (dayValue, field, value) => {
    setSchedule((prev) =>
      prev.map((item) =>
        item.day_of_week === dayValue ? { ...item, [field]: value } : item
      )
    );
  };

  const handleSave = async () => {
    setFeedback(null);
    try {
      await updateAvailability(schedule).unwrap();
      setFeedback({ type: 'success', message: 'Availability schedule saved successfully!' });
      refetch();
    } catch (err) {
      setFeedback({ type: 'error', message: err?.data?.message || 'Failed to update schedule.' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Working Availability Schedule
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Specify your weekly working hours. Customers will only be able to book you during available slots.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={handleSave}
          isLoading={isUpdating}
          icon={Save}
        >
          Save Schedule
        </Button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border flex items-center gap-2.5 text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
              : 'bg-rose-50 border-rose-100 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {isLoading ? (
        <div className="py-20 text-center">
          <Loader size="md" message="Loading your schedule..." />
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm space-y-4">
          {schedule.map((item) => {
            const dayMeta = DAYS_OF_WEEK.find((d) => d.value === item.day_of_week);

            return (
              <div
                key={item.day_of_week}
                className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  item.is_available
                    ? 'border-slate-200 bg-white shadow-2xs'
                    : 'border-slate-100 bg-slate-50 opacity-60'
                }`}
              >
                {/* Toggle & Day Label */}
                <div className="flex items-center gap-4">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.is_available}
                      onChange={() => handleToggleDay(item.day_of_week)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{dayMeta.label}</h4>
                    <span className="text-[10px] text-slate-400">
                      {item.is_available ? 'Accepting appointments' : 'Unavailable / Day Off'}
                    </span>
                  </div>
                </div>

                {/* Time Range Pickers */}
                {item.is_available && (
                  <div className="flex items-center gap-2 text-xs w-full sm:w-auto">
                    <div className="flex items-center gap-1 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="time"
                        value={item.start_time}
                        onChange={(e) =>
                          handleTimeChange(item.day_of_week, 'start_time', e.target.value)
                        }
                        className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>

                    <span className="text-slate-400 font-bold">to</span>

                    <div className="flex items-center gap-1 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="time"
                        value={item.end_time}
                        onChange={(e) =>
                          handleTimeChange(item.day_of_week, 'end_time', e.target.value)
                        }
                        className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
