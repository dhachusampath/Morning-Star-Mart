// src/Context/CartContext.js
import React, { createContext, useContext, useEffect, useReducer } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const CartContext = createContext();
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ----------------⭐ INITIAL STATE (WITH LOCALSTORAGE) ⭐------------------
const savedItems = localStorage.getItem("cartItems");

const initialState = {
  items: savedItems ? JSON.parse(savedItems) : [],
  isCartOpen: false,
};

// ----------------⭐ REDUCER ⭐------------------
const cartReducer = (state, action) => {
  switch (action.type) {
    case "SET_CART_ITEMS": {
      localStorage.setItem("cartItems", JSON.stringify(action.payload));
      return { ...state, items: action.payload };
    }

    case "ADD_TO_CART": {
      const existing = state.items.find((i) => i.id === action.payload.id);

      if (existing) {
        const newQty = existing.quantity + action.payload.quantity;

        if (newQty > existing.stock) {
          toast.error(`Only ${existing.stock} items available`);
          return state;
        }

        const updated = state.items.map((item) =>
          item.id === action.payload.id ? { ...item, quantity: newQty } : item
        );

        localStorage.setItem("cartItems", JSON.stringify(updated));
        return { ...state, items: updated };
      }

      const updatedList = [...state.items, action.payload];
      localStorage.setItem("cartItems", JSON.stringify(updatedList));
      return { ...state, items: updatedList };
    }

   case "UPDATE_QUANTITY": {
  const updated = state.items
    .map((item) =>
      item.id === action.payload.id
        ? { ...item, quantity: action.payload.quantity }
        : item
    )
    .filter((item) => item.quantity > 0); // ⭐ 0 qty removed

  localStorage.setItem("cartItems", JSON.stringify(updated));
  return { ...state, items: updated };
}


    case "REMOVE_FROM_CART": {
      const updated = state.items.filter((item) => item.id !== action.payload);

      localStorage.setItem("cartItems", JSON.stringify(updated));
      return { ...state, items: updated };
    }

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

// ----------------⭐ PROVIDER ⭐------------------
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // ----------------------------------------------------------------------
  // ⭐ LOAD CART FROM BACKEND (IF LOGGED IN)
  // ----------------------------------------------------------------------
  const getCartFromBackend = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get(`${API_BASE_URL}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success && res.data.cart) {
        const mapped = await Promise.all(
          res.data.cart.cartItems.map(async (item) => {
            const p = await axios.get(
              `${API_BASE_URL}/api/products/${item.productId}`
            );
            return {
              id: item.productId,
              name: item.name,
              price: item.price,
              image: item.image,
              quantity: item.quantity,
              stock: p.data.stock, // ⭐ REAL STOCK
            };
          })
        );

        dispatch({ type: "SET_CART_ITEMS", payload: mapped });
      }
    } catch (err) {
      console.log("Error fetching cart", err);
    }
  };

  useEffect(() => {
    getCartFromBackend();
  }, []);

  // ----------------------------------------------------------------------
  // ⭐ ADD TO CART
  // ----------------------------------------------------------------------
  const addToCart = async (product) => {
    let token = localStorage.getItem("token");

    // 🔐 Ensure guest login
    if (!token) {
      const res = await axios.post(`${API_BASE_URL}/api/auth/guest-login`);
      token = res.data.token;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
    }

    // ✅ SEND CORRECT productId
    await axios.post(
      `${API_BASE_URL}/api/cart/add`,
      {
        productId: product.id || product._id,
        quantity: product.quantity,
        image: product.image,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    dispatch({
      type: "ADD_TO_CART",
      payload: {
        ...product,
        id: product.id || product._id, // ⭐ ENSURE SAME ID EVERYWHERE
      },
    });

    toast.success("Added to cart");
  };

  // ----------------------------------------------------------------------
  // ⭐ UPDATE QUANTITY
  // ----------------------------------------------------------------------
const updateQuantityBackend = async (productId, newQty) => {
  const item = state.items.find((i) => i.id === productId);
  if (!item) return;

  // 🔴 STOCK = 0 → FORCE 0
  if (item.stock === 0) {
    dispatch({
      type: "UPDATE_QUANTITY",
      payload: { id: productId, quantity: 0 },
    });
    return;
  }

  // ❌ BLOCK ABOVE STOCK
  if (newQty > item.stock) {
    toast.error(`Only ${item.stock} in stock`);
    return;
  }

  // ❌ BLOCK NEGATIVE
  if (newQty < 0) newQty = 0;

  dispatch({
    type: "UPDATE_QUANTITY",
    payload: { id: productId, quantity: newQty },
  });

  const token = localStorage.getItem("token");
  if (token) {
    await axios.put(
      `${API_BASE_URL}/api/cart/quantity`,
      { productId, quantity: newQty },
      { headers: { Authorization: `Bearer ${token}` } }
    );
  }
};


  // ----------------------------------------------------------------------
  // ⭐ REMOVE ITEM
  // ----------------------------------------------------------------------
  const removeFromCart = async (productId) => {
    dispatch({ type: "REMOVE_FROM_CART", payload: productId });

    const token = localStorage.getItem("token");
    if (token) {
      try {
        await axios.delete(`${API_BASE_URL}/api/cart/${productId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (err) {
        console.log("Delete error:", err);
      }
    }
  };

  // ----------------------------------------------------------------------
  // ⭐ HELPERS
  // ----------------------------------------------------------------------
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

// ----------------⭐ HOOK ⭐------------------
export const useCart = () => useContext(CartContext);
