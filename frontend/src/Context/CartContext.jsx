// src/Context/CartContext.js
import React, { createContext, useContext, useEffect, useReducer } from "react";
import axios from "axios";

const CartContext = createContext();
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL; // ✅ Correct API URL

// ----------------⭐ REDUCER ⭐------------------
const cartReducer = (state, action) => {
  switch (action.type) {
    case "SET_CART_ITEMS":
      return { ...state, items: action.payload };

    case "ADD_TO_CART": {
      const existing = state.items.find((i) => i.id === action.payload.id);

      if (existing) {
        const newQty = existing.quantity + action.payload.quantity;

        // 🚫 Stop when reaching stock
        if (newQty > existing.stock) {
          toast.error(`Only ${existing.stock} available in stock`);
          return state;
        }

        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id ? { ...item, quantity: newQty } : item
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
        `${API_BASE_URL}/api/cart`, // ✅ Fixed URL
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
            stock: item.stock,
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

    console.log("🛒 ADD TO CART CLICKED");
    console.log("👉 Product ID:", product.id);
    console.log("👉 Requested Qty:", product.quantity);
    console.log("👉 Product Stock:", product.stock);

    // 🔍 Check if already in cart
    const existing = state.items.find((i) => i.id === product.id);

    if (existing) {
      console.log("📦 Product already in cart");
      console.log("🔢 Already in cart qty:", existing.quantity);

      const remaining = existing.stock - existing.quantity;

      console.log("📉 Remaining stock:", remaining);

      // ❌ Stop if exceeded
      if (product.quantity > remaining) {
        console.log("❌ EXCEEDED STOCK");
        toast.error(`Only ${remaining} items left in stock`);
        return;
      }
    } else {
      console.log("🆕 Product is NEW in cart");

      if (product.quantity > product.stock) {
        console.log("❌ EXCEEDED STOCK (NEW PRODUCT)");
        toast.error(`Only ${product.stock} items left in stock`);
        return;
      }
    }

    // 🟢 Proceed to backend call
    try {
      console.log("📡 Sending API request to backend...");

      await axios.post(
        `${API_BASE_URL}/api/cart/add`,
        {
          productId: product.id,
          quantity: product.quantity,
          image: product.image,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("✔️ Backend updated successfully");
    } catch (err) {
      console.log("🔥 Add to cart API error:", err);
    }

    console.log("🟢 Dispatching to context state");

    // Update UI
    dispatch({
      type: "ADD_TO_CART",
      payload: {
        ...product,
        stock: product.stock,
      },
    });

    console.log("🎉 ADD TO CART SUCCESS");
    console.log("🛍️ Current cart items:", state.items);
  };

  // ----------------⭐ UPDATE QUANTITY ⭐------------------
  const updateQuantityBackend = async (productId, newQty) => {
    const cartItem = state.items.find((item) => item.id === productId);
    if (!cartItem) return;

    // Calculate remaining stock
    const remaining = cartItem.stock - cartItem.quantity;

    // ❌ Stop if user tries extra
    if (newQty > cartItem.stock) {
      toast.error(`Only ${remaining} items left in stock`);
      return;
    }

    // 🚫 Prevent zero
    if (newQty < 1) newQty = 1;

    // Update UI
    dispatch({
      type: "UPDATE_QUANTITY",
      payload: { id: productId, quantity: newQty },
    });

    // Update backend
    const token = localStorage.getItem("token");
    try {
      const res = await axios.put(
        `${API_BASE_URL}/api/cart/quantity`,
        { productId, quantity: newQty },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 🟢 Use corrected quantity from backend!
      const updatedCart = res.data.cart.cartItems;

      dispatch({
        type: "SET_CART_ITEMS",
        payload: updatedCart.map((item) => ({
          id: item.productId,
          name: item.name,
          price: item.price,
          image: item.image,
          quantity: item.quantity,
          stock: item.stock,
        })),
      });
    } catch (err) {
      console.log("Quantity update error:", err);

      if (err.response && err.response.data.cart) {
        const updatedCart = err.response.data.cart.cartItems;

        dispatch({
          type: "SET_CART_ITEMS",
          payload: updatedCart.map((item) => ({
            id: item.productId,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: item.quantity,
            stock: item.stock,
          })),
        });
      }
    }
  };

  // ----------------⭐ REMOVE ITEM ⭐------------------
  const removeFromCart = async (productId) => {
    dispatch({ type: "REMOVE_FROM_CART", payload: productId });

    const token = localStorage.getItem("token");

    try {
      await axios.delete(
        `${API_BASE_URL}/api/cart/${productId}`, // ✅ Fixed URL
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

export const useCart = () => useContext(CartContext);
