import React, { useEffect, useState } from "react";
import axios from "axios";
import "./MyOrders.css";
import { useUser } from "../../Context/UserContext";
import { FiMessageCircle } from "react-icons/fi";
import { FiMapPin, FiTruck, FiLink } from "react-icons/fi";


const MyOrders = () => {

  const { API_BASE_URL  } = useUser();
  const { user, token } = useUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

const userId = user?._id || user?.id || null;

  // FILTER STATES
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("NEWEST");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!userId) return;

    const fetchOrders = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/orders/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setOrders(res.data.orders || []);
      } catch (error) {
        console.log("❌ Fetch Orders Error:", error);
      }
      setLoading(false);
    };

    fetchOrders();
  }, [userId, token]);

  // WHATSAPP REQUEST TRACK LINK
  const trackOnWhatsApp = (order) => {
    const phone = "94771234567"; // Change to your WhatsApp number

    const msg =
      `Hello, I want to track my order.%0A%0A` +
      `Order ID: ${order.orderId}%0A` +
      `Status: ${order.status}%0A` +
      `Total: LKR ${order.total}%0A%0AThank you.`;

    return `https://wa.me/${phone}?text=${msg}`;
  };

  // FILTER + SORT LOGIC
  const filteredOrders = orders
    .filter((order) => {
      if (statusFilter !== "ALL" && order.status !== statusFilter) return false;
      if (searchTerm && !order.orderId.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortOrder === "NEWEST") return new Date(b.createdAt) - new Date(a.createdAt);
      return new Date(a.createdAt) - new Date(b.createdAt);
    });

  if (!userId) {
    return (
      <div className="myorders-no-login">
        <h2>Please login to view your orders</h2>
      </div>
    );
  }

  if (loading) return <div className="myorders-loader">Loading Orders...</div>;

  return (
    <div className="myorders-wrapper">
      <h2 className="myorders-title">My Orders</h2>

      {/* FILTER BAR */}
      <div className="myorders-filter-bar">
        <input
          type="text"
          placeholder="Search Order ID..."
          className="myorders-filter-search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          className="myorders-filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="PAID">Paid</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </select>

        <select
          className="myorders-filter-select"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="NEWEST">Newest First</option>
          <option value="OLDEST">Oldest First</option>
        </select>
      </div>

      {/* ORDER LIST */}
      {filteredOrders.length === 0 ? (
        <p className="myorders-empty">No orders found</p>
      ) : (
        <div className="myorders-list">
          {filteredOrders.map((order) => (
            <div className="myorders-card" key={order._id}>
              <div className="myorders-card-header">
                <p><strong>Order ID:</strong> {order.orderId}</p>
                <span className={`myorders-status ${order.status}`}>{order.status}</span>
              </div>

              {/* ITEMS */}
              <div className="myorders-items">
                <p className="myorders-items-title">Items:</p>

                {order.items?.map((item, i) => (
                  <div className="myorders-item" key={i}>
                    <img
                      src={item.image || "/no-image.png"}
                      alt={item.name}
                      className="myorders-item-img"
                    />
                    <div className="myorders-item-info">
                      <p className="myorders-item-name">{item.name}</p>
                      <p className="myorders-item-qty">Qty: {item.quantity}</p>
                      <p className="myorders-item-price">LKR {item.price}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="myorders-footer">
                <div>
                  <p><strong>Total:</strong> LKR {order.total}</p>
                  <p className="myorders-date">{new Date(order.createdAt).toLocaleString()}</p>
                </div>

                {/* ⭐ IF TRACKING AVAILABLE → SHOW TRACKING DETAILS */}
                {order.trackingNumber ? (
                  <div className="tracking-box">
                    <p><FiTruck /> <strong>Status:</strong> {order.shippingStatus}</p>
                    <p><FiMapPin /> <strong>Tracking No:</strong> {order.trackingNumber}</p>
                    <a
                      href={order.trackingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tracking-link"
                    >
                      <FiLink /> Track Package
                    </a>
                  </div>
                ) : (
                  // ⭐ IF NO TRACKING → SHOW REQUEST BUTTON
                  <a
                    href={trackOnWhatsApp(order)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="myorders-track-btn"
                  >
                    <FiMessageCircle size={18} /> Request Track Order
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
