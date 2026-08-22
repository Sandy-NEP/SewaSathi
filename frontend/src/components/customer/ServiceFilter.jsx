import React from 'react';
import { Filter, Star, RefreshCw, MapPin, DollarSign, Calendar } from 'lucide-react';
import { Button } from '../common/Button.jsx';
import { DAYS_OF_WEEK, PRICING_TYPES } from '../../utils/constants.js';

export const ServiceFilter = ({
  categories = [],
  selectedCategory,
  onSelectCategory,
  filters = {},
  onFilterChange,
  onReset,
  className,
}) => {
  return (
    <div className={`bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6 ${className}`}>
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">Filter Professionals</h3>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Categories Selector */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
          Category
        </label>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => onSelectCategory('')}
            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              !selectedCategory
                ? 'bg-indigo-50 text-indigo-700 font-bold'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.slug || cat.id)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
                selectedCategory === cat.slug || selectedCategory === cat.id
                  ? 'bg-indigo-50 text-indigo-700 font-bold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{cat.name}</span>
              {cat.provider_count > 0 && (
                <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full">
                  {cat.provider_count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Sorted By */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
          sorted by
        </label>
        <select
          value={filters.sortBy || 'rating'}
          onChange={(e) => onFilterChange({ sortBy: e.target.value })}
          className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white text-slate-800"
        >
          <option value="rating">Top Rated ⭐</option>
          <option value="jobs">Most Completed Jobs 🔨</option>
          <option value="price_low">Price: Low to High</option>
          <option value="price_high">Price: High to Low</option>
          <option value="newest">Newest First</option>
        </select>
      </div>

      {/* City / Location Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
          City / Location
        </label>
        <div className="relative">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.city || ''}
            onChange={(e) => onFilterChange({ city: e.target.value })}
            placeholder="e.g. Kathmandu, Lalitpur"
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
          Minimum Rating
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {[4.5, 4.0, 3.0, 0].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onFilterChange({ minRating: r })}
              className={`py-1.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 border transition-colors ${
                Number(filters.minRating) === r
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {r > 0 ? (
                <>
                  <span>{r}</span>
                  <Star className="w-3 h-3 fill-current text-amber-300" />
                </>
              ) : (
                'Any'
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Availability Day */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
          Available On
        </label>
        <select
          value={filters.dayOfWeek !== undefined ? filters.dayOfWeek : ''}
          onChange={(e) => onFilterChange({ dayOfWeek: e.target.value })}
          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
        >
          <option value="">Any Day</option>
          {DAYS_OF_WEEK.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      {/* Pricing Type */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
          Pricing Type
        </label>
        <select
          value={filters.pricingType || ''}
          onChange={(e) => onFilterChange({ pricingType: e.target.value })}
          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
        >
          <option value="">All Pricing Types</option>
          {PRICING_TYPES.map((pt) => (
            <option key={pt.value} value={pt.value}>
              {pt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
