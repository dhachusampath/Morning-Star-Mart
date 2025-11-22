import React from "react";
import { FiShoppingCart } from "react-icons/fi";
import { useCart } from "../../Context/CartContext";
import "./CartIcon.css";

const CartIcon = () => {
  const { getCartItemsCount, toggleCart } = useCart();
  const itemCount = getCartItemsCount();

  return (
    <div className="cart-icon-container" onClick={toggleCart}>
      <FiShoppingCart className="cart-icon" />
      {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
    </div>
  );
};

export default CartIcon;
