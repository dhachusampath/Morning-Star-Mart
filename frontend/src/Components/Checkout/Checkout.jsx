import React, { useState, useEffect } from "react";
import { useCart } from "../../Context/CartContext";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiUser, FiGift, FiMapPin } from "react-icons/fi";
import axios from "axios";
import "./Checkout.css";
import { useUser } from "../../Context/UserContext";
import { toast } from "react-toastify";

import image1 from "../../assets/Footerlogos/1.png";
import image2 from "../../assets/Footerlogos/2.png";
import image3 from "../../assets/Footerlogos/3.png";
import image4 from "../../assets/Footerlogos/4.png";
import image5 from "../../assets/Footerlogos/5.png";
import image6 from "../../assets/Footerlogos/6.png";

const CheckoutPage = () => {
  const { API_BASE_URL } = useUser();
  const { items, getCartTotal } = useCart();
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
    if (sameAsShipping) setBilling({ ...shipping });
  }, [shipping, sameAsShipping]);

  const handleShippingChange = (e) => {
    setShipping((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleBillingChange = (e) => {
    setBilling((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ----------------------------
  // COUPON SYSTEM
  // ----------------------------
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [couponList, setCouponList] = useState([]);
  const [couponLoading, setCouponLoading] = useState(false);
  const [showCoupons, setShowCoupons] = useState(false);

  // ⭐ FETCH COUPONS FROM BACKEND
  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        setCouponLoading(true);
        const res = await axios.get(`${API_BASE_URL}/api/coupons/all`);
        if (res.data.success) setCouponList(res.data.coupons || []);
      } catch (err) {
        console.log("Coupon fetch error", err);
      } finally {
        setCouponLoading(false);
      }
    };
    fetchCoupons();
  }, []);

  // ----------------------------
  // PRICING (MUST BE ABOVE applyCoupon)
  // ----------------------------
  const subtotal = getCartTotal();
  const shippingFee = paymentMethod === "COD" ? 250 : 0;
  const tax = 0;

  const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0;

  const total = subtotal + shippingFee - couponDiscount;

  // ----------------------------
  // APPLY COUPON
  // ----------------------------
  // ----------------------------
  // APPLY COUPON (REPLACEMENT)
  // ----------------------------
  const applyCoupon = async (e) => {
    // If this button is inside a form and has no type, event may be a submit.
    if (e && e.preventDefault) e.preventDefault();

    const code = couponInput.trim();
    if (!code) {
      toast.warning("Please enter a coupon code");
      return;
    }

    // Make sure coupons are loaded (non-blocking) and normalize numbers
    const subtotalNum = Number(subtotal || 0);

    // Try to find coupon locally first (case-insensitive)
    const selected = couponList.find(
      (c) => String(c.code).toLowerCase() === code.toLowerCase()
    );

    // If found locally -> do local checks before calling backend
    if (selected) {
      // parse numeric values
      const minAmount = Number(selected.minAmount || 0);
      const expiresAt = selected.expiresAt
        ? new Date(selected.expiresAt)
        : null;
      const now = new Date();

      // expiry
      if (expiresAt && now > expiresAt) {
        toast.error("Coupon expired");
        return;
      }

      // min order check
      if (subtotalNum < minAmount) {
        const needed = minAmount - subtotalNum;
        toast.error(
          `Minimum order amount is Rs.${minAmount} (you need Rs.${needed} more)`
        );
        return;
      }

      // passed local checks -> call backend to get exact discount (and server-side validation)
      try {
        const res = await axios.post(
          `${API_BASE_URL}/api/coupons/apply`,
          { code: selected.code, subtotal: subtotalNum },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (!res.data.success) {
          setAppliedCoupon(null);
          toast.error(res.data.msg || "Coupon not applicable");
          return;
        }

        setAppliedCoupon({
          code: res.data.coupon.code,
          discount: res.data.discount,
          type: res.data.coupon.type,
        });

        toast.success(`Coupon Applied: ${res.data.coupon.code}`);
      } catch (err) {
        console.error("Coupon Error", err);
        toast.error("Failed to apply coupon");
      }

      return;
    }

    // If not found locally, call backend anyway (maybe admin created it recently).
    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/coupons/apply`,
        { code, subtotal: subtotalNum },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      if (!res.data.success) {
        setAppliedCoupon(null);
        toast.error(res.data.msg || "Coupon not applicable");
        return;
      }

      setAppliedCoupon({
        code: res.data.coupon.code,
        discount: res.data.discount,
        type: res.data.coupon.type,
      });

      toast.success(`Coupon Applied: ${res.data.coupon.code}`);
    } catch (err) {
      console.error("Coupon Error", err);
      toast.error("Failed to apply coupon");
    }
  };

  // ⭐ AUTO-REVALIDATE COUPON WHEN CART CHANGES
  useEffect(() => {
    if (!appliedCoupon) return;

    const revalidateCoupon = async () => {
      try {
        const res = await axios.post(
          `${API_BASE_URL}/api/coupons/apply`,
          {
            code: appliedCoupon.code,
            subtotal: subtotal,
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (res.data.success) {
          setAppliedCoupon({
            code: res.data.coupon.code,
            discount: res.data.discount,
            type: res.data.coupon.type,
          });
        } else {
          setAppliedCoupon(null);
          toast.info("Coupon removed: " + res.data.msg);
        }
      } catch (err) {}
    };

    revalidateCoupon();
  }, [subtotal]);

  // ----------------------------
  // SUBMIT ORDER
  // ----------------------------
const handleSubmit = async (e) => {
  e.preventDefault();

  // 🚨 HARD BLOCK IF USER NOT LOGGED IN
  if (!user || !user._id) {
    toast.error("Please login to place an order");
    navigate("/login");
    return;
  }

  setLoading(true);

  try {
    const payload = {
      userId: user._id, // ✅ GUARANTEED NOW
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
      email: user.email,
    };

    // ---------------- COD ----------------
    if (paymentMethod === "COD") {
      const res = await axios.post(
        `${API_BASE_URL}/api/orders/create-cod`,
        payload
      );

      if (!res.data.success) {
        toast.error("COD Order failed");
        setLoading(false);
        return;
      }

      navigate(`/order-success?orderId=${res.data.orderId}`);
      return;
    }

    // ---------------- ONLINE ----------------
    const res = await axios.post(
      `${API_BASE_URL}/api/orders/create`,
      payload
    );

    if (!res.data.success) {
      toast.error("Online payment failed");
      setLoading(false);
      return;
    }

    window.location.href = res.data.paymentUrl;
  } catch (err) {
    console.error("Checkout Error", err);
    toast.error("Something went wrong");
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
        {/* HEADER */}
        <div className="chk-header">
          <button className="chk-back-btn" onClick={() => navigate(-1)}>
            <FiArrowLeft size={20} /> Back
          </button>
          <h1>Checkout</h1>
        </div>

        <div className="chk-content">
          {/* LEFT SIDE */}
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
                  <label>Phone *</label>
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
                  <label>Province *</label>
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

              {/* BILLING */}
              <div className="chk-checkbox">
                <input
                  type="checkbox"
                  checked={sameAsShipping}
                  onChange={() => setSameAsShipping(!sameAsShipping)}
                />
                <label>Billing address same as shipping</label>
              </div>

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
                    <label>Province *</label>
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

              {/* PAYMENT */}
              <div className="chk-pay-logos">
                <img src={image1} alt="" />
                <img src={image2} alt="" />
                <img src={image3} alt="" />
                <img src={image4} alt="" />
                <img src={image5} alt="" />
                <img src={image6} alt="" />
              </div>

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
              </div>

              <button
                className="chk-place-btn"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Processing..."
                  : paymentMethod === "COD"
                  ? "Place Order (COD)"
                  : `Proceed to Pay Rs.${total}`}
              </button>
            </form>
          </div>

          {/* RIGHT SIDE SUMMARY */}
          <div className="chk-right">
            <div className="chk-coupon-box">
              <h3>
                <FiGift /> Apply Coupon
              </h3>
              <div
                className={`chk-coupon-row ${
                  appliedCoupon ? "coupon-active" : ""
                }`}
              >
                <input
                  type="text"
                  placeholder="Enter coupon..."
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  disabled={appliedCoupon ? true : false}
                />

                {!appliedCoupon ? (
                  <button onClick={applyCoupon} disabled={!couponInput.trim()}>
                    Apply
                  </button>
                ) : (
                  <button
                    type="button"
                    className="chk-remove-inline"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput("");
                      toast.info("Coupon removed");
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>

              {appliedCoupon && (
                <p className="coupon-applied-label">
                  ✔ Applied: <strong>{appliedCoupon.code}</strong>
                </p>
              )}

              <button
                className="chk-view-coupon"
                onClick={() => setShowCoupons(!showCoupons)}
              >
                View Coupons
              </button>

              {showCoupons && (
                <div className="chk-coupon-list">
                  {couponLoading ? (
                    <p>Loading...</p>
                  ) : couponList.length === 0 ? (
                    <p>No coupons available</p>
                  ) : (
                    couponList.map((c, i) => (
                      <div
                        key={i}
                        className="chk-coupon-item"
                        onClick={() => {
                          setCouponInput(c.code);
                          setShowCoupons(false);
                        }}
                      >
                        <strong>{c.code}</strong> —{" "}
                        {c.type === "percent" ? `${c.value}%` : `Rs.${c.value}`}{" "}
                        off
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* ORDER SUMMARY */}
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
                <span>Shipping</span>
                <span>Rs.{shippingFee}</span>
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
