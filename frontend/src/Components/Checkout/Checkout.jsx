import React, { useContext, useState } from 'react';
import './Checkout.css';
import { CartContext } from '../../Context/CartContext';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useContext(CartContext);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    paymentMethod: 'credit-card'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Process checkout here
    console.log('Checkout submitted:', formData);
    clearCart();
    // Redirect to confirmation page
  };

  return (
    <div className="co-container">
      <h1 className="co-title">Checkout</h1>
      
      <div className="co-content">
        <form className="co-form" onSubmit={handleSubmit}>
          <div className="co-section">
            <h2 className="co-section-title">Contact Information</h2>
            <div className="co-form-group">
              <label htmlFor="firstName">First Name</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="co-form-group">
              <label htmlFor="lastName">Last Name</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="co-form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="co-form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="co-section">
            <h2 className="co-section-title">Shipping Address</h2>
            <div className="co-form-group">
              <label htmlFor="address">Address</label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>
            <div className="co-form-group">
              <label htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>
            <div className="co-form-row">
              <div className="co-form-group">
                <label htmlFor="state">State</label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="co-form-group">
                <label htmlFor="zip">ZIP Code</label>
                <input
                  type="text"
                  id="zip"
                  name="zip"
                  value={formData.zip}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="co-section">
            <h2 className="co-section-title">Payment Method</h2>
            <div className="co-payment-methods">
              <label className="co-payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="credit-card"
                  checked={formData.paymentMethod === 'credit-card'}
                  onChange={handleChange}
                />
                <span>Credit Card</span>
              </label>
              <label className="co-payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="paypal"
                  checked={formData.paymentMethod === 'paypal'}
                  onChange={handleChange}
                />
                <span>PayPal</span>
              </label>
              <label className="co-payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="upi"
                  checked={formData.paymentMethod === 'upi'}
                  onChange={handleChange}
                />
                <span>UPI</span>
              </label>
            </div>

            {formData.paymentMethod === 'credit-card' && (
              <div className="co-credit-card-form">
                <div className="co-form-group">
                  <label htmlFor="cardNumber">Card Number</label>
                  <input
                    type="text"
                    id="cardNumber"
                    name="cardNumber"
                    placeholder="1234 5678 9012 3456"
                  />
                </div>
                <div className="co-form-row">
                  <div className="co-form-group">
                    <label htmlFor="expiry">Expiry Date</label>
                    <input
                      type="text"
                      id="expiry"
                      name="expiry"
                      placeholder="MM/YY"
                    />
                  </div>
                  <div className="co-form-group">
                    <label htmlFor="cvv">CVV</label>
                    <input
                      type="text"
                      id="cvv"
                      name="cvv"
                      placeholder="123"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <button type="submit" className="co-submit-btn">
            Place Order
          </button>
        </form>

        <div className="co-summary">
          <h2 className="co-summary-title">Order Summary</h2>
          <div className="co-order-items">
            {cart.map(item => (
              <div key={item.id} className="co-order-item">
                <div className="co-order-item-img">
                  <img src={item.image} alt={item.name} />
                </div>
                <div className="co-order-item-details">
                  <h4>{item.name}</h4>
                  <p>₹{item.price.toLocaleString()} × {item.quantity}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="co-total-row">
            <span>Subtotal</span>
            <span>₹{cartTotal.toLocaleString()}</span>
          </div>
          <div className="co-total-row">
            <span>Shipping</span>
            <span className="co-shipping-free">FREE</span>
          </div>
          <div className="co-total-row co-grand-total">
            <span>Total</span>
            <span>₹{cartTotal.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;