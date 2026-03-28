import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async ({ userId, items, address, total, couponCode }, { rejectWithValue }) => {
    try {
      const orderData = {
        id: Date.now().toString(),
        userId,
        items,
        deliveryAddress: address,
        total,
        couponCode: couponCode || null,
        status: 'placed',
        timeline: [
          {
            status: 'placed',
            time: new Date().toISOString(),
            message: 'Order placed successfully!',
          },
        ],
        createdAt: new Date().toISOString(),
        estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
        deliveryLocation: null,
      };

      console.log('Mock order placed:', orderData);
      return orderData;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchUserOrders = createAsyncThunk(
  'orders/fetchUserOrders',
  async (userId, { rejectWithValue }) => {
    try {
      console.log('Mock fetch orders for user:', userId);
      return [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    orders: [],
    activeOrder: null,
    loading: false,
    placing: false,
    error: null,
  },
  reducers: {
    setActiveOrder: (state, action) => {
      state.activeOrder = action.payload;
    },
    updateOrderStatus: (state, action) => {
      const { orderId, status, location, message } = action.payload;
      const order = state.orders.find((o) => o.id === orderId);

      if (order) {
        order.status = status;
        if (location) order.deliveryLocation = location;
        if (message) {
          order.timeline.push({
            status,
            time: new Date().toISOString(),
            message,
          });
        }
      }

      if (state.activeOrder?.id === orderId) {
        state.activeOrder.status = status;
        if (location) state.activeOrder.deliveryLocation = location;
      }
    },
    clearActiveOrder: (state) => {
      state.activeOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.placing = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.placing = false;
        state.activeOrder = action.payload;
        state.orders.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.placing = false;
        state.error = action.payload;
      })
      .addCase(fetchUserOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setActiveOrder, updateOrderStatus, clearActiveOrder } =
  ordersSlice.actions;

export const selectOrders = (state) => state.orders.orders;
export const selectActiveOrder = (state) => state.orders.activeOrder;
export const selectOrdersLoading = (state) => state.orders.loading;
export const selectOrderPlacing = (state) => state.orders.placing;

export default ordersSlice.reducer;