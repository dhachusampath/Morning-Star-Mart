// Components/CartOverlay.js
import React, { useContext } from "react";
import { CartContext } from "../Context/CartContext";

const CartOverlay = () => {
  const { isCartOpen, closeCart } = useContext(CartContext);

  return (
    <div
      className={`cart-overlay ${isCartOpen ? "active" : ""}`}
      onClick={closeCart}
    />
  );
};

export default CartOverlay;