import React, { useState, useEffect } from 'react';
import {
  useGetMyServiceAreasQuery,
  useUpdateServiceAreasMutation,
} from '../redux/api/providerApi.js';
import { Button } from '../components/common/Button.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { MapPin, Plus, Trash2, Check, AlertCircle, Save } from 'lucide-react';

export const ManageServiceArea = () => {
  const { data, isLoading, refetch } = useGetMyServiceAreasQuery();
  const [updateServiceAreas, { isLoading: isUpdating }] = useUpdateServiceAreasMutation();

  const [areas, setAreas] = useState([]);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (data?.data && Array.isArray(data.data)) {
      setAreas(data.data);
    }
  }, [data]);

  const handleAddArea = () => {
    setAreas((prev) => [
      ...prev,
      { city: 'Kathmandu', area_name: '', radius_km: 10 },
    ]);
  };

  const handleRemoveArea = (index) => {
    setAreas((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleChange = (index, field, value) => {
    setAreas((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleSave = async () => {
    setFeedback(null);
    try {
      await updateServiceAreas(areas).unwrap();
      setFeedback({ type: 'success', message: 'Service coverage areas updated successfully!' });
      refetch();
    } catch (err) {
      setFeedback({ type: 'error', message: err?.data?.message || 'Failed to update areas.' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Service Coverage Areas
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Specify the cities, municipalities, and distance radiuses where you can travel for on-site services.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="md" onClick={handleAddArea} icon={Plus}>
            Add Area
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleSave}
            isLoading={isUpdating}
            icon={Save}
          >
            Save Areas
          </Button>
        </div>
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
          <Loader size="md" message="Loading your service areas..." />
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm space-y-4">
          {areas.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No custom areas added. Click "Add Area" above to specify coverage locations.
            </div>
          ) : (
            areas.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 w-full">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">City</label>
                    <input
                      type="text"
                      value={item.city}
                      onChange={(e) => handleChange(idx, 'city', e.target.value)}
                      placeholder="e.g. Kathmandu"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">
                      Neighborhood / Landmark
                    </label>
                    <input
                      type="text"
                      value={item.area_name || ''}
                      onChange={(e) => handleChange(idx, 'area_name', e.target.value)}
                      placeholder="e.g. Baneshwor, Thamel"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">
                      Coverage Radius (km)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={item.radius_km || 10}
                      onChange={(e) => handleChange(idx, 'radius_km', parseInt(e.target.value, 10))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveArea(idx)}
                  className="text-rose-500 hover:text-rose-700 p-2 rounded-xl hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
