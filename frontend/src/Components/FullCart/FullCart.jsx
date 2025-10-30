import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import './FullCart.css';
import { CartContext } from '../../Context/CartContext';

const FullCart = () => {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartCount,
    cartTotal,
    clearCart
  } = useContext(CartContext);

  return (
    <div className="fc-container">
      <div className="fc-header">
        <h1 className="fc-title">Your Shopping Cart ({cartCount})</h1>
        {cart.length > 0 && (
          <button className="fc-clear-btn" onClick={clearCart}>
            Clear All Items
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="fc-empty">
          <div className="fc-empty-icon">🛒</div>
          <h2 className="fc-empty-title">Your cart is empty</h2>
          <p className="fc-empty-text">Looks like you haven't added anything to your cart yet</p>
          <Link to="/categories" className="fc-shop-btn">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="fc-content">
          <div className="fc-items">
            {cart.map((item) => (
              <div key={`${item.id}-${item.quantity}`} className="fc-item">
                <div className="fc-item-img-container">
                  <img src={item.image} alt={item.name} className="fc-item-img" />
                </div>
                <div className="fc-item-details">
                  <h3 className="fc-item-name">{item.name}</h3>
                  <p className="fc-item-price">Rs.{item.price.toLocaleString()}</p>
                  <div className="fc-quantity-controls">
                    <button
                      className="fc-quantity-btn"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>
                    <span className="fc-quantity-value">{item.quantity}</span>
                    <button
                      className="fc-quantity-btn"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="fc-remove-btn"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove Item
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="fc-summary">
            <div className="fc-summary-card">
              <h3 className="fc-summary-title">Order Summary</h3>
              <div className="fc-summary-row">
                <span>Subtotal ({cartCount} items)</span>
                <span>Rs.{cartTotal.toLocaleString()}</span>
              </div>
              <div className="fc-summary-row">
                <span>Shipping</span>
                <span className="fc-shipping-free">FREE</span>
              </div>
              <div className="fc-summary-row fc-total">
                <span>Total</span>
                <span className="fc-total-amount">Rs.{cartTotal.toLocaleString()}</span>
              </div>
              <Link to="/checkout" className="fc-checkout-btn">
                Proceed to Checkout
              </Link>
              <Link to="/categories" className="fc-continue-btn">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FullCart;