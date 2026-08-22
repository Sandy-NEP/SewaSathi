import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSearchProvidersQuery } from '../redux/api/providerApi.js';
import { useGetCategoriesQuery } from '../redux/api/serviceApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { ServiceProviderCard } from '../components/customer/ServiceProviderCard.jsx';
import { ServiceFilter } from '../components/customer/ServiceFilter.jsx';
import { FindServicePromoBanner } from '../components/customer/FindServicePromoBanner.jsx';
import { Pagination } from '../components/common/Pagination.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ProfessionHelper } from '../components/profession_components/ProfessionHelper.jsx';
import { SlidersHorizontal, Search, X } from 'lucide-react';

export const FindService = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  const currentCategory = searchParams.get('category') || '';
  const currentSearch = searchParams.get('search') || '';
  const currentCity = searchParams.get('city') || '';
  const currentMinRating = searchParams.get('min_rating') || 0;
  const currentPricingType = searchParams.get('pricing_type') || '';
  const currentDayOfWeek = searchParams.get('day_of_week') || '';
  const currentSort = searchParams.get('sort_by') || 'rating';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(Boolean(currentSearch));
  const [searchInputValue, setSearchInputValue] = useState(currentSearch);
  const searchInputRef = useRef(null);
  const searchContainerRef = useRef(null);
  const resultsRef = useRef(null);

  // Synchronize search input if URL changes
  useEffect(() => {
    setSearchInputValue(currentSearch);
    if (currentSearch) {
      setIsSearchExpanded(true);
    }
  }, [currentSearch]);

  // Focus input when search expands with a slight delay for transition smoothness
  useEffect(() => {
    if (isSearchExpanded && searchInputRef.current) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isSearchExpanded]);

  // Smoothly collapse search on click outside if empty and no active search filter
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target) &&
        !searchInputValue.trim() &&
        !currentSearch
      ) {
        setIsSearchExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchInputValue, currentSearch]);

  // Queries
  const { data: catData } = useGetCategoriesQuery();
  const { data: providersData, isLoading, isFetching } = useSearchProvidersQuery({
    category_slug: currentCategory,
    search: currentSearch,
    city: currentCity,
    min_rating: currentMinRating ? parseFloat(currentMinRating) : undefined,
    pricing_type: currentPricingType || undefined,
    day_of_week: currentDayOfWeek !== '' ? parseInt(currentDayOfWeek, 10) : undefined,
    sort_by: currentSort,
    page: currentPage,
    limit: 12,
  });

  const categories = catData?.data || [];
  const rawProviders = providersData?.data?.providers || [];
  const providers = rawProviders.filter(
    (p) => !isAuthenticated || !user?.id || p.user_id !== user.id
  );
  const totalPages = providersData?.data?.totalPages || 1;
  const totalCount = providersData?.data?.total || 0;

  const updateParam = (newParams) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined) {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    });
    next.set('page', '1'); // Reset to page 1 on filter change
    setSearchParams(next);
  };

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', newPage.toString());
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSearchInputValue('');
    setIsSearchExpanded(false);
    setSearchParams(new URLSearchParams());
  };

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    updateParam({ search: searchInputValue.trim() });
  };

  const handleClearSearch = () => {
    setSearchInputValue('');
    updateParam({ search: '' });
    setIsSearchExpanded(false);
  };

  const scrollToResults = () => {
    if (resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-4 sm:pb-6 space-y-6 sm:space-y-8">
      {/* Top Banner: Advertising Promo Carousel */}
      <FindServicePromoBanner onExploreClick={scrollToResults} />

      {/* Main Grid: Filters Sidebar + Providers Results */}
      <div ref={resultsRef} className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start pt-2">
        {/* Desktop Sidebar Filter */}
        <div className="hidden lg:block space-y-6 sticky top-24">
          <ServiceFilter
            categories={categories}
            selectedCategory={currentCategory}
            onSelectCategory={(catSlug) => updateParam({ category: catSlug })}
            filters={{
              city: currentCity,
              minRating: currentMinRating,
              pricingType: currentPricingType,
              dayOfWeek: currentDayOfWeek,
              sortBy: currentSort,
            }}
            onFilterChange={(newFilters) => {
              const mapped = {};
              if (newFilters.city !== undefined) mapped.city = newFilters.city;
              if (newFilters.minRating !== undefined) mapped.min_rating = newFilters.minRating;
              if (newFilters.pricingType !== undefined) mapped.pricing_type = newFilters.pricingType;
              if (newFilters.dayOfWeek !== undefined) mapped.day_of_week = newFilters.dayOfWeek;
              if (newFilters.sortBy !== undefined) mapped.sort_by = newFilters.sortBy;
              updateParam(mapped);
            }}
            onReset={handleResetFilters}
          />

          {/* Profession-Specific Tips Component */}
          {currentCategory && (
            <ProfessionHelper slug={currentCategory} />
          )}
        </div>

        {/* Results Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Controls Bar: Results Count + Expandable Search Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm min-h-[64px]">
            <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
              <span>
                Showing <span className="font-bold text-slate-900">{providers.length}</span> of{' '}
                <span className="font-bold text-slate-900">{totalCount}</span> verified professionals
              </span>
              {currentCategory && (
                <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-md">
                  {categories.find((c) => c.slug === currentCategory)?.name || currentCategory}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              {/* Mobile Filter Toggle Button */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-slate-200 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 shadow-2xs"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
              </button>

              {/* Ultra-Smooth Animated Expandable Search Bar */}
              <div ref={searchContainerRef} className="relative flex items-center justify-end">
                <form
                  onSubmit={handleSearchSubmit}
                  onClick={() => {
                    if (!isSearchExpanded) {
                      setIsSearchExpanded(true);
                    }
                  }}
                  className={`group relative flex items-center h-10 rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isSearchExpanded
                      ? 'w-64 sm:w-80 md:w-96 bg-white border border-indigo-400 shadow-sm ring-4 ring-indigo-500/10'
                      : 'w-10 bg-indigo-50/80 hover:bg-indigo-100 border border-indigo-200/80 text-indigo-600 hover:text-indigo-700 cursor-pointer shadow-2xs'
                  }`}
                >
                  {/* Left Search Icon (Trigger button when collapsed, indicator when expanded) */}
                  <button
                    type={isSearchExpanded ? 'submit' : 'button'}
                    onClick={(e) => {
                      if (!isSearchExpanded) {
                        e.preventDefault();
                        setIsSearchExpanded(true);
                      }
                    }}
                    className={`w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full transition-colors duration-200 focus:outline-none ${
                      isSearchExpanded
                        ? 'text-indigo-600 hover:text-indigo-800'
                        : 'text-indigo-600 group-hover:text-indigo-700 group-hover:scale-105'
                    }`}
                    title={isSearchExpanded ? 'Submit search' : 'Search verified services'}
                  >
                    <Search className="w-4 h-4 transition-transform duration-200" />
                  </button>

                  {/* Input field with smooth opacity fade & zero clipping or double border artifacts */}
                  <input
                    ref={searchInputRef}
                    type="text"
                    tabIndex={isSearchExpanded ? 0 : -1}
                    value={searchInputValue}
                    onChange={(e) => setSearchInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSearchSubmit(e);
                      if (e.key === 'Escape') handleClearSearch();
                    }}
                    placeholder="What service do you need?"
                    className={`w-full bg-transparent text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none border-none p-0 pr-2 transition-opacity duration-200 ${
                      isSearchExpanded ? 'opacity-100 delay-100' : 'opacity-0 pointer-events-none'
                    }`}
                  />

                  {/* Clear / Close Button */}
                  {isSearchExpanded && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="flex-shrink-0 mr-2.5 p-1 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 active:bg-slate-200 transition-all duration-150"
                      title="Clear and close search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </form>
              </div>
            </div>
          </div>

          {/* Mobile Filter Drawer / Collapse */}
          {isMobileFilterOpen && (
            <div className="lg:hidden">
              <ServiceFilter
                categories={categories}
                selectedCategory={currentCategory}
                onSelectCategory={(catSlug) => {
                  updateParam({ category: catSlug });
                  setIsMobileFilterOpen(false);
                }}
                filters={{
                  city: currentCity,
                  minRating: currentMinRating,
                  pricingType: currentPricingType,
                  dayOfWeek: currentDayOfWeek,
                  sortBy: currentSort,
                }}
                onFilterChange={(newFilters) => {
                  const mapped = {};
                  if (newFilters.city !== undefined) mapped.city = newFilters.city;
                  if (newFilters.minRating !== undefined) mapped.min_rating = newFilters.minRating;
                  if (newFilters.pricingType !== undefined) mapped.pricing_type = newFilters.pricingType;
                  if (newFilters.dayOfWeek !== undefined) mapped.day_of_week = newFilters.dayOfWeek;
                  if (newFilters.sortBy !== undefined) mapped.sort_by = newFilters.sortBy;
                  updateParam(mapped);
                }}
                onReset={() => {
                  handleResetFilters();
                  setIsMobileFilterOpen(false);
                }}
              />
            </div>
          )}

          {/* Providers Grid */}
          {isLoading || isFetching ? (
            <div className="py-20 text-center">
              <Loader size="lg" message="Searching verified service providers..." />
            </div>
          ) : providers.length === 0 ? (
            <EmptyState
              title="No service providers found"
              description="Try adjusting your category, city filter, or search query to find available professionals."
              actionLabel="Clear All Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {providers.map((provider) => (
                  <ServiceProviderCard key={provider.id} provider={provider} />
                ))}
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

