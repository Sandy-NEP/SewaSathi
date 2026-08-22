import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedCategory: null,
  searchQuery: '',
  filters: {
    city: '',
    district: '',
    minRating: 0,
    pricingType: '',
    minPrice: '',
    maxPrice: '',
    dayOfWeek: '',
  },
};

export const serviceSlice = createSlice({
  name: 'service',
  initialState,
  reducers: {
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
      state.searchQuery = '';
      state.selectedCategory = null;
    },
  },
});

export const { setSelectedCategory, setSearchQuery, setFilters, resetFilters } = serviceSlice.actions;
export default serviceSlice.reducer;
