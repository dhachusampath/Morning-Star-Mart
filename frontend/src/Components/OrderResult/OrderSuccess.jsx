import React from "react";
import { FiCheckCircle } from "react-icons/fi";
import { useLocation } from "react-router-dom";
import "./OrderResult.css";

const OrderSuccess = () => {
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const orderId = query.get("orderId");

  return (
    <div className="mm-success-wrapper">
      <div className="mm-success-card">
        <FiCheckCircle className="mm-success-icon" />

        <h1 className="mm-success-title">Order Successful!</h1>
        <p className="mm-success-text">Thank you for your purchase.</p>

        <p className="mm-success-order">Your Order ID:</p>

        <div className="mm-success-id">
          {orderId ? orderId : "Order ID not found"}
        </div>

        <a href="/my-orders" className="mm-success-btn">
          View My Orders
        </a>
      </div>
    </div>
  );
};

export default OrderSuccess;
