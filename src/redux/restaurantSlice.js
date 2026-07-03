import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import restaurantService from '../services/restaurantService';

const initialState = {
  restaurants: [],
  restaurant: null,
  isLoading: false,
  isError: false,
  message: '',
};

export const getRestaurants = createAsyncThunk(
  'restaurants/getAll',
  async (filters, thunkAPI) => {
    try {
      return await restaurantService.getRestaurants(filters);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const getRestaurant = createAsyncThunk(
  'restaurants/getOne',
  async (id, thunkAPI) => {
    try {
      return await restaurantService.getRestaurant(id);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const restaurantSlice = createSlice({
  name: 'restaurants',
  initialState,
  reducers: {
    resetRestaurantState: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getRestaurants.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getRestaurants.fulfilled, (state, action) => {
        state.isLoading = false;
        state.restaurants = action.payload.data;
      })
      .addCase(getRestaurants.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getRestaurant.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getRestaurant.fulfilled, (state, action) => {
        state.isLoading = false;
        state.restaurant = action.payload.data;
      })
      .addCase(getRestaurant.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { resetRestaurantState } = restaurantSlice.actions;
export default restaurantSlice.reducer;
