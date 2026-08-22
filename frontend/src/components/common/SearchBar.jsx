import React, { useState } from 'react';
import { Search, MapPin, ArrowRight } from 'lucide-react';
import { Button } from './Button.jsx';
import { cn } from '../../utils/helpers.js';

export const SearchBar = ({ onSearch, initialQuery = '', initialLocation = '', className }) => {
  const [query, setQuery] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ search: query.trim(), city: location.trim() });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'flex flex-col sm:flex-row items-center bg-white p-2 rounded-2xl sm:rounded-full shadow-elevated border border-slate-100 gap-2',
        className
      )}
    >
      <div className="flex items-center flex-1 px-4 py-2 w-full">
        <Search className="w-5 h-5 text-indigo-600 mr-3 flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What service do you need? (e.g. Plumber, Wiring, AC repair)"
          className="w-full bg-transparent border-none text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      <div className="hidden sm:block w-px h-8 bg-slate-200" />

      <div className="flex items-center sm:w-56 px-4 py-2 w-full">
        <MapPin className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City / Area (e.g. Kathmandu)"
          className="w-full bg-transparent border-none text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="md"
        className="w-full sm:w-auto rounded-xl sm:rounded-full px-6 shadow-md"
        icon={ArrowRight}
        iconPosition="right"
      >
        Find Services
      </Button>
    </form>
  );
};
