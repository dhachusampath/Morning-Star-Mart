import React, { useState, useEffect } from "react";
import { useCart } from "../../Context/CartContext";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiUser, FiGift, FiMapPin } from "react-icons/fi";
import axios from "axios";
import "./Checkout.css";
import { useUser } from "../../Context/UserContext";
import image1 from "../../assets/Footerlogos/1.png";
import image2 from "../../assets/Footerlogos/2.png";
import image3 from "../../assets/Footerlogos/3.png";
import image4 from "../../assets/Footerlogos/4.png";
import image5 from "../../assets/Footerlogos/5.png";
import image6 from "../../assets/Footerlogos/6.png";

const CheckoutPage = () => {
  const { API_BASE_URL } = useUser();
  const { items, getCartTotal } = useCart(); // ⭐ removed clearCart
  const { user } = useUser();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("ONLINE"); // ONLINE | COD

  // ----------------------------
  // SHIPPING
  // ----------------------------
  const [shipping, setShipping] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    country: "",
    state: "",
    address: "",
    city: "",
    postalCode: "",
  });

  // ----------------------------
  // BILLING
  // ----------------------------
  const [billing, setBilling] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    country: "",
    state: "",
    address: "",
    city: "",
    postalCode: "",
  });

  const [sameAsShipping, setSameAsShipping] = useState(true);

  useEffect(() => {
    if (sameAsShipping) {
      setBilling({ ...shipping });
    }
  }, [shipping, sameAsShipping]);

  const handleShippingChange = (e) => {
    const { name, value } = e.target;
    setShipping((prev) => ({ ...prev, [name]: value }));
  };

  const handleBillingChange = (e) => {
    const { name, value } = e.target;
    setBilling((prev) => ({ ...prev, [name]: value }));
  };

  // ----------------------------
  // COUPONS
  // ----------------------------
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [showCoupons, setShowCoupons] = useState(false);

  const COUPONS = [];

  const applyCoupon = () => {
    const match = COUPONS.find((c) => c.code === couponInput.toUpperCase());
    setAppliedCoupon(match || null);
  };

  // ----------------------------
  // PRICING (NO TAX - TAX INCLUDED)
  // ----------------------------
  const subtotal = getCartTotal();
  const shippingFee = paymentMethod === "COD" ? 250 : 0; // COD Only
  const tax = 0;

  let couponDiscount = 0;
  if (appliedCoupon) {
    couponDiscount =
      appliedCoupon.type === "percent"
        ? Math.round((subtotal * appliedCoupon.value) / 100)
        : appliedCoupon.value;
  }

  const total = subtotal + shippingFee - couponDiscount;

  // ----------------------------
  // SUBMIT PAYMENT
  // ----------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        userId: user?._id || user?.id || null,
        items,
        shipping,
        billing,
        subtotal,
        shippingFee,
        tax,
        coupon: appliedCoupon
          ? { code: appliedCoupon.code, discount: couponDiscount }
          : null,
        total,
        paymentMethod,
        email: user?.email || "guest@example.com",
      };

      // ⭐ COD FLOW
      if (paymentMethod === "COD") {
        const res = await axios.post(
          `${API_BASE_URL}/api/orders/create-cod`,
          payload
        );

        if (!res.data.success) {
          alert("COD Order failed");
          setLoading(false);
          return;
        }

        const codOrderId = res.data.orderId;

        navigate(`/order-success?orderId=${codOrderId}`);
        return;
      }

      // ⭐ ONLINE PAYMENT (Genie)
      const res = await axios.post(
        `${API_BASE_URL}/api/orders/create`,
        payload
      );

      if (!res.data.success) {
        alert("Order failed");
        setLoading(false);
        return;
      }

      window.location.href = res.data.paymentUrl;
    } catch (err) {
      console.error("🔥 Checkout Error:", err);
      alert("Something went wrong");
    }

    setLoading(false);
  };

  // ----------------------------
  // EMPTY CART
  // ----------------------------
  if (items.length === 0) {
    return (
      <div className="chk-empty-cart">
        <h2>Your cart is empty</h2>
        <button onClick={() => navigate("/")} className="chk-continue-btn">
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="chk-page">
      <div className="chk-container">
        <div className="chk-header">
          <button className="chk-back-btn" onClick={() => navigate(-1)}>
            <FiArrowLeft size={20} /> Back
          </button>
          <h1>Checkout</h1>
        </div>

        <div className="chk-content">
          <div className="chk-left">
            <form onSubmit={handleSubmit}>
              {/* SHIPPING */}
              <section className="chk-section">
                <h2>
                  <FiMapPin /> Shipping Address
                </h2>

                <div className="chk-row">
                  <div className="chk-group">
                    <label>First Name *</label>
                    <input
                      type="text"
                      name="firstName"
                      required
                      value={shipping.firstName}
                      onChange={handleShippingChange}
                    />
                  </div>

                  <div className="chk-group">
                    <label>Last Name *</label>
                    <input
                      type="text"
                      name="lastName"
                      required
                      value={shipping.lastName}
                      onChange={handleShippingChange}
                    />
                  </div>
                </div>

                <div className="chk-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={shipping.phone}
                    onChange={handleShippingChange}
                  />
                </div>

                <div className="chk-group">
                  <label>Country *</label>
                  <select
                    name="country"
                    required
                    value={shipping.country}
                    onChange={handleShippingChange}
                  >
                    <option value="">Select Country</option>
                    <option value="Sri Lanka">Sri Lanka</option>
                  </select>
                </div>

                <div className="chk-group">
                  <label>Provinces *</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={shipping.state}
                    onChange={handleShippingChange}
                  />
                </div>

                <div className="chk-group">
                  <label>Address *</label>
                  <input
                    type="text"
                    name="address"
                    required
                    value={shipping.address}
                    onChange={handleShippingChange}
                  />
                </div>

                <div className="chk-row">
                  <div className="chk-group">
                    <label>City *</label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={shipping.city}
                      onChange={handleShippingChange}
                    />
                  </div>

                  <div className="chk-group">
                    <label>Postal Code *</label>
                    <input
                      type="text"
                      name="postalCode"
                      required
                      value={shipping.postalCode}
                      onChange={handleShippingChange}
                    />
                  </div>
                </div>
              </section>

              {/* BILLING SAME AS SHIPPING */}
              <div className="chk-checkbox">
                <input
                  type="checkbox"
                  checked={sameAsShipping}
                  onChange={() => setSameAsShipping(!sameAsShipping)}
                />
                <label>Billing address same as shipping</label>
              </div>

              {/* BILLING SECTION */}
              {!sameAsShipping && (
                <section className="chk-section">
                  <h2>
                    <FiUser /> Billing Address
                  </h2>

                  <div className="chk-row">
                    <div className="chk-group">
                      <label>First Name *</label>
                      <input
                        type="text"
                        name="firstName"
                        required
                        value={billing.firstName}
                        onChange={handleBillingChange}
                      />
                    </div>

                    <div className="chk-group">
                      <label>Last Name *</label>
                      <input
                        type="text"
                        name="lastName"
                        required
                        value={billing.lastName}
                        onChange={handleBillingChange}
                      />
                    </div>
                  </div>

                  <div className="chk-group">
                    <label>Phone *</label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={billing.phone}
                      onChange={handleBillingChange}
                    />
                  </div>

                  <div className="chk-group">
                    <label>Country *</label>
                    <select
                      name="country"
                      required
                      value={billing.country}
                      onChange={handleBillingChange}
                    >
                      <option value="">Select Country</option>
                      <option value="Sri Lanka">Sri Lanka</option>
                    </select>
                  </div>

                  <div className="chk-group">
                    <label>Provinces*</label>
                    <input
                      type="text"
                      name="state"
                      required
                      value={billing.state}
                      onChange={handleBillingChange}
                    />
                  </div>

                  <div className="chk-group">
                    <label>Address *</label>
                    <input
                      type="text"
                      name="address"
                      required
                      value={billing.address}
                      onChange={handleBillingChange}
                    />
                  </div>

                  <div className="chk-row">
                    <div className="chk-group">
                      <label>City *</label>
                      <input
                        type="text"
                        name="city"
                        required
                        value={billing.city}
                        onChange={handleBillingChange}
                      />
                    </div>

                    <div className="chk-group">
                      <label>Postal Code *</label>
                      <input
                        type="text"
                        name="postalCode"
                        required
                        value={billing.postalCode}
                        onChange={handleBillingChange}
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* PAYMENT LOGOS ROW */}
              <div className="chk-pay-logos">
                <img src={image1} alt="Visa" />
                <img src={image2} alt="Mastercard" />
                <img src={image3} alt="Amex" />
                <img src={image4} alt="Genie" />
                <img src={image5} alt="Visa Debit" />
                <img src={image6} alt="Master Debit" />
              </div>

              {/* PAYMENT METHOD */}
              <div className="chk-payment-methods">
                <h3>Payment Method</h3>

                <label className="chk-pay-option">
                  <input
                    type="radio"
                    value="ONLINE"
                    checked={paymentMethod === "ONLINE"}
                    onChange={() => setPaymentMethod("ONLINE")}
                  />
                  Online Payment (Genie)
                </label>

                <label className="chk-pay-option">
                  <input
                    type="radio"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                  />
                  Cash on Delivery (COD)
                </label>

                {paymentMethod === "COD" && (
                  <p className="chk-cod-note">
                    Shipping charge applies for COD. Tax included.
                  </p>
                )}
              </div>

              <button
                className="chk-place-btn"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Processing..."
                  : paymentMethod === "COD"
                  ? `Place Order (COD)`
                  : `Proceed to Pay Rs.${total}`}
              </button>
            </form>
          </div>

          {/* RIGHT SUMMARY */}
          <div className="chk-right">
            <div className="chk-coupon-box">
              <h3>
                <FiGift /> Apply Coupon
              </h3>

              <div className="chk-coupon-row">
                <input
                  type="text"
                  placeholder="Enter coupon..."
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button onClick={applyCoupon}>Apply</button>
              </div>

              <button
                className="chk-view-coupon"
                onClick={() => setShowCoupons(!showCoupons)}
              >
                View Coupons
              </button>

              {showCoupons && (
                <div className="chk-coupon-list">
                  {COUPONS.map((c, i) => (
                    <div
                      key={i}
                      className="chk-coupon-item"
                      onClick={() => {
                        setCouponInput(c.code);
                        setShowCoupons(false);
                      }}
                    >
                      <strong>{c.code}</strong> — {c.description}
                    </div>
                  ))}
                </div>
              )}

              {appliedCoupon && (
                <p className="chk-coupon-applied">
                  Applied: <strong>{appliedCoupon.code}</strong>
                </p>
              )}
            </div>

            <h3>Order Summary</h3>

            <div className="chk-items">
              {items.map((item) => (
                <div key={item.id} className="chk-item">
                  <img src={item.image} alt={item.name} />

                  <div>
                    <h4>{item.name}</h4>
                    <p>
                      Rs.{item.price} × {item.quantity}
                    </p>
                  </div>

                  <span className="chk-item-total">
                    Rs.{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="chk-totals">
              <div className="chk-total-row">
                <span>Subtotal</span>
                <span>Rs.{subtotal}</span>
              </div>

              <div className="chk-total-row">
                <span>
                  Shipping {paymentMethod === "COD" ? "(COD Only)" : ""}
                </span>
                <span>Rs.{shippingFee}</span>
              </div>

              <div className="chk-total-row">
                <span>Tax</span>
                <span>Included</span>
              </div>

              {appliedCoupon && (
                <div className="chk-total-row chk-disc-row">
                  <span>Coupon Discount</span>
                  <span>- Rs.{couponDiscount}</span>
                </div>
              )}

              <div className="chk-total-row chk-grand">
                <span>Total</span>
                <span>Rs.{total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
