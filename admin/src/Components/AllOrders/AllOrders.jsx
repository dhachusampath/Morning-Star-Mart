import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiArrowLeft, FiEye, FiSearch, FiFilter } from "react-icons/fi";
import { FiTruck } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import "./AllOrders.css";
import { useStore } from "../context/Store";
import { FiTrash2 } from "react-icons/fi";

const AllOrders = () => {
  const { API_BASE_URL } = useStore();
  const [orders, setOrders] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const [openTrackModal, setOpenTrackModal] = useState(false);
  const [trackData, setTrackData] = useState({
    trackingNumber: "",
    trackingLink: "",
    shippingStatus: "PROCESSING",
  });

  const handleDelete = async (orderId) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;

    try {
      const res = await axios.delete(
        `${API_BASE_URL}/api/orders/delete/${orderId}`
      );

      if (res.data.success) {
        alert("Order deleted successfully!");

        const updatedOrders = orders.filter((o) => o.orderId !== orderId);
        setOrders(updatedOrders);
        setFiltered(updatedOrders);
      } else {
        alert("Failed to delete order");
      }
    } catch (err) {
      console.error("❌ Delete Error:", err);
      alert("Error deleting order");
    }
  };

  // LOAD ORDERS
  useEffect(() => {
    const loadOrders = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/orders/all`);
        setOrders(res.data.orders);
        setFiltered(res.data.orders);
        setLoading(false);
      } catch (err) {
        console.error("❌ Failed:", err);
      }
    };
    loadOrders();
  }, []);

  // SEARCH + FILTER
  useEffect(() => {
    let data = [...orders];

    if (search) {
      data = data.filter(
        (o) =>
          o.orderId.toLowerCase().includes(search.toLowerCase()) ||
          `${o.shipping?.firstName} ${o.shipping?.lastName}`
            .toLowerCase()
            .includes(search.toLowerCase()) ||
          o.email?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (statusFilter !== "")
      data = data.filter((o) => o.status === statusFilter);

    setFiltered(data);
  }, [search, statusFilter, orders]);

  // OPEN TRACK MODAL
  const openTracking = (order) => {
    setSelectedOrder(order);
    setTrackData({
      trackingNumber: order.trackingNumber || "",
      trackingLink: order.trackingLink || "",
      shippingStatus: order.shippingStatus || "PROCESSING",
    });
    setOpenTrackModal(true);
  };

  // UPDATE TRACKING
  const updateTracking = async () => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/shipping/update-tracking/${selectedOrder.orderId}`,
        trackData
      );

      if (res.data.success) {
        alert("Tracking updated!");

        const updatedList = orders.map((o) =>
          o.orderId === selectedOrder.orderId ? { ...o, ...trackData } : o
        );

        setOrders(updatedList);
        setFiltered(updatedList);

        setOpenTrackModal(false);
      } else {
        alert("Failed to update tracking");
      }
    } catch (err) {
      console.error("❌ Update Tracking Error:", err);
      alert("Error updating tracking");
    }
  };

  return (
    <div className="orderDashboard">
      {/* ================= LIST PAGE ================= */}
      {!selectedOrder && (
        <>
          <header className="orderHeader">
            <h1 className="orderTitle">Order Management</h1>
            <p className="orderSubtitle">
              Manage and track all customer orders
            </p>
          </header>

          <div className="orderControls">
            <div className="searchContainer">
              <FiSearch className="searchIcon" />
              <input
                type="text"
                placeholder="Search by Order ID, Name, Email…"
                className="searchInput"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="filterContainer">
              <FiFilter className="filterIcon" />
              <select
                className="filterSelect"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="FAILED">Failed</option>
                <option value="PROCESSING">Processing</option>
                <option value="SHIPPED">Shipped</option>
                <option value="DELIVERED">Delivered</option>
              </select>
            </div>
          </div>

          <div className="orderTableContainer">
            {loading ? (
              <div className="loadingState">
                <div className="loadingSpinner"></div>
                <p>Loading Orders...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="emptyState">
                <p>No orders found</p>
                <span>Try adjusting your search or filters</span>
              </div>
            ) : (
              <table className="orderTable">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Total (Rs)</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((o) => (
                    <tr key={o._id} className="orderRow">
                      <td className="orderIdCell">{o.orderId}</td>

                      <td className="customerCell">
                        <div className="customerInfo">
                          <span className="customerName">
                            {o.shipping?.firstName} {o.shipping?.lastName}
                          </span>
                          <span className="customerEmail">{o.email}</span>
                        </div>
                      </td>

                      <td className="amountCell">Rs {o.total}</td>

                      <td className="paymentCell">
                        <span
                          className={`paymentBadge ${o.paymentMethod?.toLowerCase()}`}
                        >
                          {o.paymentMethod}
                        </span>
                      </td>

                      <td className="statusCell">
                        <span
                          className={`statusBadge status-${o.status.toLowerCase()}`}
                        >
                          {o.status}
                        </span>
                      </td>

                      <td className="dateCell">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>

                      <td className="actionsCell">
                        <div className="actionButtons">
                          <a
                            className="actionBtn whatsappBtn"
                            href={`https://wa.me/${o.shipping?.phone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <FaWhatsapp />
                          </a>
                          <button
                            className="actionBtn trackBtn"
                            onClick={() => openTracking(o)}
                          >
                            <FiTruck size={18} />
                          </button>

                          <button
                            className="actionBtn viewBtn"
                            onClick={() => setSelectedOrder(o)}
                          >
                            <FiEye />
                          </button>
                          <button
                            className="actionBtn deleteBtn"
                            onClick={() => handleDelete(o.orderId)}
                            title="Delete Order"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ================= DETAILS PAGE ================= */}
      {selectedOrder && !openTrackModal && (
        <div className="orderDetailView">
          <nav className="detailNav">
            <button
              className="backButton"
              onClick={() => setSelectedOrder(null)}
            >
              <FiArrowLeft />
              Back to Orders
            </button>
          </nav>

          <header className="detailHeader">
            <h2>Order #{selectedOrder.orderId}</h2>
            <span
              className={`orderStatusBadge status-${selectedOrder.status.toLowerCase()}`}
            >
              {selectedOrder.status}
            </span>
          </header>

          <div className="detailGrid">
            {/* ORDER INFO */}
            <section className="detailCard">
              <h3 className="cardTitle">Order Information</h3>
              <div className="infoGrid">
                <div className="infoItem">
                  <label>Order ID</label>
                  <span>{selectedOrder.orderId}</span>
                </div>
                <div className="infoItem">
                  <label>Status</label>
                  <span>{selectedOrder.status}</span>
                </div>
                <div className="infoItem">
                  <label>Payment Method</label>
                  <span>{selectedOrder.paymentMethod}</span>
                </div>
                <div className="infoItem">
                  <label>Order Date</label>
                  <span>
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="infoItem">
                  <label>Customer Email</label>
                  <span>{selectedOrder.email}</span>
                </div>
              </div>
            </section>

            {/* SHIPPING */}
            <section className="detailCard">
              <h3 className="cardTitle">Shipping Details</h3>
              <div className="addressCard">
                <strong>
                  {selectedOrder.shipping.firstName}{" "}
                  {selectedOrder.shipping.lastName}
                </strong>
                <p>{selectedOrder.shipping.phone}</p>
                <p>{selectedOrder.shipping.address}</p>
                <p>
                  {selectedOrder.shipping.city}, {selectedOrder.shipping.state}
                </p>
                <p>
                  {selectedOrder.shipping.country} -{" "}
                  {selectedOrder.shipping.postalCode}
                </p>
              </div>
            </section>

            {/* BILLING */}
            <section className="detailCard">
              <h3 className="cardTitle">Billing Details</h3>
              <div className="addressCard">
                <strong>
                  {selectedOrder.billing.firstName}{" "}
                  {selectedOrder.billing.lastName}
                </strong>
                <p>{selectedOrder.billing.phone}</p>
                <p>{selectedOrder.billing.address}</p>
                <p>
                  {selectedOrder.billing.city}, {selectedOrder.billing.state}
                </p>
                <p>
                  {selectedOrder.billing.country} -{" "}
                  {selectedOrder.billing.postalCode}
                </p>
              </div>
            </section>

            {/* ITEMS */}
            <section className="detailCard itemsCard">
              <h3 className="cardTitle">Order Items</h3>
              <div className="itemsList">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="orderItem">
                    <img
                      src={item.image}
                      className="itemImage"
                      alt={item.name}
                    />
                    <div className="itemDetails">
                      <h4 className="itemTitle">{item.name}</h4>
                      <div className="itemMeta">
                        <span>Price: Rs {item.price}</span>
                        <span>Qty: {item.quantity}</span>
                        <span className="itemTotal">
                          Total: Rs {item.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* PAYMENT SUMMARY */}
            <section className="detailCard summaryCard">
              <h3 className="cardTitle">Payment Summary</h3>
              <div className="summaryList">
                <div className="summaryItem">
                  <span>Subtotal</span>
                  <span>Rs {selectedOrder.subtotal}</span>
                </div>
                <div className="summaryItem">
                  <span>Shipping Fee</span>
                  <span>Rs {selectedOrder.shippingFee}</span>
                </div>
                <div className="summaryItem">
                  <span>Tax</span>
                  <span>Rs {selectedOrder.tax}</span>
                </div>
                <div className="summaryDivider"></div>
                <div className="summaryTotal">
                  <span>Final Total</span>
                  <span> Rs {selectedOrder.total}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================= TRACKING MODAL ================= */}
      {openTrackModal && (
        <div className="modalOverlay">
          <div className="modalContainer">
            <div className="modalHeader">
              <h2>Update Tracking Information</h2>
              <p>Order #{selectedOrder?.orderId}</p>
            </div>

            <div className="modalBody">
              <div className="inputGroup">
                <label className="inputLabel">Tracking Number</label>
                <input
                  type="text"
                  className="formInput"
                  value={trackData.trackingNumber}
                  onChange={(e) =>
                    setTrackData({
                      ...trackData,
                      trackingNumber: e.target.value,
                    })
                  }
                  placeholder="Enter tracking number"
                />
              </div>

              <div className="inputGroup">
                <label className="inputLabel">Tracking Link</label>
                <input
                  type="text"
                  className="formInput"
                  value={trackData.trackingLink}
                  onChange={(e) =>
                    setTrackData({ ...trackData, trackingLink: e.target.value })
                  }
                  placeholder="Enter tracking URL"
                />
              </div>

              <div className="inputGroup">
                <label className="inputLabel">Shipping Status</label>
                <select
                  className="formSelect"
                  value={trackData.shippingStatus}
                  onChange={(e) =>
                    setTrackData({
                      ...trackData,
                      shippingStatus: e.target.value,
                    })
                  }
                >
                  <option value="PROCESSING">Processing</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="IN_TRANSIT">In Transit</option>
                  <option value="DELIVERED">Delivered</option>
                </select>
              </div>
            </div>

            <div className="modalActions">
              <button
                className="btnSecondary"
                onClick={() => setOpenTrackModal(false)}
              >
                Cancel
              </button>
              <button className="btnPrimary" onClick={updateTracking}>
                Update Tracking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllOrders;
