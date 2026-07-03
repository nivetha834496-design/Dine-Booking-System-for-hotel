import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import bookingService from '../services/bookingService';

const initialState = {
  reservations: [],
  activeReservation: null,
  isLoading: false,
  isError: false,
  message: '',
};

export const createReservation = createAsyncThunk(
  'bookings/create',
  async (bookingData, thunkAPI) => {
    try {
      return await bookingService.createReservation(bookingData);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const getUserReservations = createAsyncThunk(
  'bookings/getUserAll',
  async (_, thunkAPI) => {
    try {
      return await bookingService.getUserReservations();
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const cancelReservation = createAsyncThunk(
  'bookings/cancel',
  async (id, thunkAPI) => {
    try {
      return await bookingService.cancelReservation(id);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const bookingSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    resetBookingState: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.message = '';
      state.activeReservation = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createReservation.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createReservation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.activeReservation = action.payload.data;
      })
      .addCase(createReservation.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getUserReservations.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getUserReservations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reservations = action.payload.data;
      })
      .addCase(getUserReservations.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(cancelReservation.fulfilled, (state, action) => {
        state.isLoading = false;
        // Find and update the status of the cancelled reservation in local state
        state.reservations = state.reservations.map((res) =>
          res._id === action.meta.arg ? { ...res, bookingStatus: 'Cancelled' } : res
        );
      });
  },
});

export const { resetBookingState } = bookingSlice.actions;
export default bookingSlice.reducer;
