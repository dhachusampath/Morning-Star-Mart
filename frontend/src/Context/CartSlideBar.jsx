import React, { useContext } from "react";
import { CartContext } from "../Context/CartContext";
import { Link } from "react-router-dom";
import "./SideCartPanel.css";

const SideCartPanel = () => {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartCount,
    cartTotal,
    isCartOpen,
    closeCart,
    clearCart,
  } = useContext(CartContext);

  const handleCheckoutClick = () => {
    // Close cart panel when proceeding to checkout
    closeCart();
  };

  const handleViewCartClick = () => {
    // Close cart panel when viewing full cart
    closeCart();
  };

  return (
    <div className={`scp-container ${isCartOpen ? "scp-open" : ""}`}>
      <div className="scp-overlay" onClick={closeCart}></div>
      
      <div className="scp-content">
        <div className="scp-header">
          <h3 className="scp-title">Your Shopping Cart ({cartCount})</h3>
          <button className="scp-close-btn" onClick={closeCart} aria-label="Close cart">
            &times;
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="scp-empty">
            <div className="scp-empty-icon">🛒</div>
            <p className="scp-empty-text">Your cart is empty</p>
            <Link to="/categories" className="scp-continue-btn" onClick={closeCart}>
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="scp-items">
              {cart.map((item) => (
                <div key={`${item.id}-${item.quantity}`} className="scp-item">
                  <div className="scp-item-img-container">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="scp-item-img"
                    />
                  </div>
                  <div className="scp-item-details">
                    <h4 className="scp-item-name">{item.name}</h4>
                    <p className="scp-item-price">Rs.{item.price.toLocaleString()}</p>
                    <div className="scp-quantity-controls">
                      <button
                        className="scp-quantity-btn"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="scp-quantity-value">{item.quantity}</span>
                      <button
                        className="scp-quantity-btn"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="scp-remove-btn"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="scp-summary">
              <div className="scp-subtotal">
                <span>Subtotal:</span>
                <span className="scp-total-amount">Rs.{cartTotal.toLocaleString()}</span>
              </div>
              
              <div className="scp-action-btns">
                <Link 
                  to="/cart" 
                  className="scp-view-cart-btn"
                  onClick={handleViewCartClick}
                >
                  View Full Cart
                </Link>
                <Link 
                  to="/checkout" 
                  className="scp-checkout-btn"
                  onClick={handleCheckoutClick}
                >
                  Secure Checkout
                </Link>
                <button 
                  className="scp-clear-btn" 
                  onClick={clearCart}
                >
                  Clear All Items
                </button>
              </div>
              
              <div className="scp-shipping-note">
                Free shipping on orders over රු2000
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SideCartPanel;