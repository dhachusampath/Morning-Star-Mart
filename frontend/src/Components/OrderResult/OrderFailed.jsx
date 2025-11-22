import React from "react";
import { FiXCircle } from "react-icons/fi";
import "./OrderResult.css";

const OrderFailed = ({ orderId }) => {
  return (
    <div className="mm-fail-wrapper">
      <div className="mm-fail-card">
        <FiXCircle className="mm-fail-icon" />

        <h1 className="mm-fail-title">Payment Failed</h1>
        <p className="mm-fail-text">
          Something went wrong with your transaction.
        </p>

        {orderId && (
          <>
            <p className="mm-fail-order">Order ID:</p>
            <div className="mm-fail-id">{orderId}</div>
          </>
        )}

        <a href="/checkout" className="mm-fail-btn">
          Try Again
        </a>
      </div>
    </div>
  );
};

export default OrderFailed;
