import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isNotificationPanelOpen: false,
};

export const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    toggleNotificationPanel: (state) => {
      state.isNotificationPanelOpen = !state.isNotificationPanelOpen;
    },
    closeNotificationPanel: (state) => {
      state.isNotificationPanelOpen = false;
    },
  },
});

export const { toggleNotificationPanel, closeNotificationPanel } = notificationSlice.actions;
export default notificationSlice.reducer;
