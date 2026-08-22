import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  activeTab: 'all',
  currentBooking: null,
};

export const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    setCurrentBooking: (state, action) => {
      state.currentBooking = action.payload;
    },
  },
});

export const { setActiveTab, setCurrentBooking } = bookingSlice.actions;
export default bookingSlice.reducer;
