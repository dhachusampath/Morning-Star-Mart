import React, { useState, useEffect } from "react";
import { useCart } from "../../Context/CartContext";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiUser, FiGift, FiMapPin } from "react-icons/fi";
import axios from "axios";
import "./Checkout.css";
import { useUser } from "../../Context/UserContext";

const CheckoutPage = () => {
  const { API_BASE_URL } = useUser();
  const { items, getCartTotal } = useCart(); // ⭐ removed clearCart
  const { user } = useUser();
  const navigate = useNavigate();
  const[coupons,setCoupons] = useState([]);
  const[showCoupons,setShowCoupons] = useState(false);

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


  useEffect(() =>{
  const fetchCoupons = async() =>{
    try{
    const res = await axios.get(`${API_BASE_URL}/api/coupons/all`);
    if(res.data.success){
      setCoupons(res.data.coupons);
    }
    }
    catch(err){
    console.error("Failed to load coupons");
    }
  }
  fetchCoupons();
  })


  useEffect(() => {
  const storedUser = localStorage.getItem("user");
  if (!storedUser) {
    toast.info("Redirecting to cart...");
    navigate("/cart");
  }
}, []);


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


const applyCoupon = async (couponCode) => {
  try {
    const storedUser = JSON.parse(localStorage.getItem("user"));

    const res = await axios.post(`${API_BASE_URL}/api/coupons/apply`, {
      code: couponCode,
      subtotal,
      email: storedUser?.email || "guest@morningmart.com"
    });

    if (!res.data.success) {
      alert(res.data.msg);
      return;
    }

    setAppliedCoupon({
      code: res.data.coupon.code,
      discount: res.data.discount,
    });

    setShowCoupons(false);
  } catch (error) {
    alert("Failed to apply coupon");
  }
};

  // ----------------------------
  // PRICING (NO TAX - TAX INCLUDED)
  // ----------------------------
  const subtotal = getCartTotal();
  const shippingFee = paymentMethod === "COD" ? 250 : 0; // COD Only
  const tax = 0;
const couponDiscount = appliedCoupon?.discount || 0;

const total = subtotal + shippingFee - couponDiscount;


  // ----------------------------
  // SUBMIT PAYMENT
  // ----------------------------
const handleSubmit = async (e) => {
  e.preventDefault();

  const storedUser = JSON.parse(localStorage.getItem("user"));
  if (!storedUser) {
    toast.error("User session expired. Please refresh the page.");
    return;
  }

  setLoading(true);

  try {
    const payload = {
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
      email: storedUser.email || "guest@morningmart.com",
    };

    const token = localStorage.getItem("token");

    if (paymentMethod === "COD") {
      const res = await axios.post(
        `${API_BASE_URL}/api/orders/create-cod`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.data.success) {
        toast.error("COD Order failed");
        setLoading(false);
        return;
      }

      navigate(`/order-success?orderId=${res.data.orderId}`);
      return;
    }

    // ONLINE PAYMENT
    const res = await axios.post(
      `${API_BASE_URL}/api/orders/create`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    window.location.href = res.data.paymentUrl;

  } catch (err) {
    console.error("Checkout error:", err);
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
                  <label>State *</label>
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
                    <label>State *</label>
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
         
  <h3><FiGift /> Available Coupons</h3>

  <button
    className="chk-view-coupon"
    type="button"
    onClick={() => setShowCoupons(!showCoupons)}
  >
    View Coupons
  </button>

  {showCoupons && (
    <div className="chk-coupon-list">
      {coupons.length === 0 && <p>No coupons available</p>}

      {coupons.map((c) => (
        <div
          key={c._id}
          className="chk-coupon-item"
          onClick={() => applyCoupon(c.code)}
        >
          <strong>{c.code}</strong>
          <span>
            {c.type === "percent"
              ? `${c.value}% OFF`
              : `Rs.${c.value} OFF`}
          </span>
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
