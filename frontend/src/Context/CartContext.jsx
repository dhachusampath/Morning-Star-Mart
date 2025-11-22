// src/Context/CartContext.js
import React, { createContext, useContext, useEffect, useReducer } from "react";
import axios from "axios";

const CartContext = createContext();
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;  // ✅ Correct API URL

// ----------------⭐ REDUCER ⭐------------------
const cartReducer = (state, action) => {
  switch (action.type) {
    case "SET_CART_ITEMS":
      return { ...state, items: action.payload };

    case "ADD_TO_CART": {
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id
              ? { ...item, quantity: action.payload.quantity }
              : item
          ),
        };
      }
      return { ...state, items: [...state.items, action.payload] };
    }

    case "UPDATE_QUANTITY":
      return {
        ...state,
        items: state.items
          .map((item) =>
            item.id === action.payload.id
              ? { ...item, quantity: action.payload.quantity }
              : item
          )
          .filter((item) => item.quantity > 0),
      };

    case "REMOVE_FROM_CART":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };

    case "OPEN_CART":
      return { ...state, isCartOpen: true };

    case "CLOSE_CART":
      return { ...state, isCartOpen: false };

    case "TOGGLE_CART":
      return { ...state, isCartOpen: !state.isCartOpen };

    default:
      return state;
  }
};

const initialState = {
  items: [],
  isCartOpen: false,
};

// ----------------⭐ PROVIDER ⭐------------------
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // ⭐ GET CART FROM BACKEND (FIXED)
  const getCartFromBackend = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get(
        `${API_BASE_URL}/api/cart`,    // ✅ Fixed URL
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success && res.data.cart) {
        dispatch({
          type: "SET_CART_ITEMS",
          payload: res.data.cart.cartItems.map((item) => ({
            id: item.productId,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: item.quantity,
          })),
        });
      }
    } catch (err) {
      console.log("Error fetching cart", err);
    }
  };

  useEffect(() => {
    getCartFromBackend();
  }, []);

  // ----------------⭐ ADD TO CART ⭐------------------
  const addToCart = async (product) => {
    const token = localStorage.getItem("token");

    try {
      await axios.post(
        `${API_BASE_URL}/api/cart/add`,     // ✅ Fixed URL
        {
          productId: product.id,
          quantity: product.quantity,
          image: product.image,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    } catch (err) {
      console.log("Add to cart error:", err);
    }

    dispatch({ type: "ADD_TO_CART", payload: product });
  };

  // ----------------⭐ UPDATE QUANTITY ⭐------------------
  const updateQuantityBackend = async (productId, newQty) => {
    // Update UI instantly
    dispatch({
      type: "UPDATE_QUANTITY",
      payload: { id: productId, quantity: newQty },
    });

    const token = localStorage.getItem("token");

    try {
      await axios.put(
        `${API_BASE_URL}/api/cart/quantity`,     // ✅ Fixed URL
        { productId, quantity: newQty },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.log("Quantity update error:", err);
    }
  };

  // ----------------⭐ REMOVE ITEM ⭐------------------
  const removeFromCart = async (productId) => {
    dispatch({ type: "REMOVE_FROM_CART", payload: productId });

    const token = localStorage.getItem("token");

    try {
      await axios.delete(
        `${API_BASE_URL}/api/cart/${productId}`,   // ✅ Fixed URL
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.log("Delete error:", err);
    }
  };

  // ----------------⭐ HELPERS ⭐------------------
  const getCartItemsCount = () => {
    const unique = new Set();
    state.items.forEach((item) => unique.add(item.id));
    return unique.size;
  };

  const getCartTotal = () =>
    state.items.reduce((t, i) => t + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        isCartOpen: state.isCartOpen,

        addToCart,
        updateQuantityBackend,
        removeFromCart,
        getCartFromBackend,

        openCart: () => dispatch({ type: "OPEN_CART" }),
        closeCart: () => dispatch({ type: "CLOSE_CART" }),
        toggleCart: () => dispatch({ type: "TOGGLE_CART" }),

        getCartItemsCount,
        getCartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CcartContext);
