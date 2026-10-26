import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  cartItems: localStorage.getItem('cartItems')
    ? JSON.parse(localStorage.getItem('cartItems'))
    : [],
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      const itemId = item._id || item.productID;
      const existItem = state.cartItems.find(
        (x) => (x._id || x.productID) === itemId
      );
      if (existItem) {
        existItem.qty = (existItem.qty || 1) + (item.qty || 1);
      } else {
        state.cartItems.push({
          ...item,
          _id: itemId,
          productID: itemId,
          qty: item.qty || 1,
        });
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(
        (x) => (x._id || x.productID) !== action.payload
      );
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    incrementQuantity: (state, action) => {
      const item = state.cartItems.find(
        (x) => (x._id || x.productID) === action.payload
      );
      if (item) {
        item.qty = (item.qty || 1) + 1;
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    decrementQuantity: (state, action) => {
      const item = state.cartItems.find(
        (x) => (x._id || x.productID) === action.payload
      );
      if (item) {
        if ((item.qty || 1) > 1) {
          item.qty -= 1;
        } else {
          state.cartItems = state.cartItems.filter(
            (x) => (x._id || x.productID) !== action.payload
          );
        }
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    updateQuantity: (state, action) => {
      const { id, qty } = action.payload;
      const item = state.cartItems.find(
        (x) => (x._id || x.productID) === id
      );
      if (item && qty > 0) {
        item.qty = qty;
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    clearCart: (state) => {
      state.cartItems = [];
      localStorage.removeItem('cartItems');
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  updateQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
