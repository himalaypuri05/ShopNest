import React from "react";
import { Link, useLocation } from "react-router-dom";

const OrderSuccess = () => {
  const location = useLocation();
  const { orderId, order, paymentMethod, totalAmount } = location.state || {};

  return (
    <div
      style={{
        maxWidth: "720px",
        margin: "60px auto",
        padding: "40px 30px",
        background: "#141416",
        borderRadius: "20px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        boxShadow: "0 20px 60px rgba(0, 0, 0, 0.6)",
      }}
    >
      {/* Success Icon */}
      <div
        style={{
          width: "88px",
          height: "88px",
          margin: "0 auto 24px",
          background: "rgba(16, 185, 129, 0.15)",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "2px solid rgba(16, 185, 129, 0.3)",
          boxShadow: "0 0 30px rgba(16, 185, 129, 0.2)",
        }}
      >
        <svg
          width="44"
          height="44"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#10b981"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <h1 style={{ fontSize: "2.4rem", color: "#fff", marginBottom: "10px", fontWeight: "700" }}>
          Order Confirmed!
        </h1>
        <p style={{ color: "#a1a1aa", fontSize: "1.05rem", lineHeight: "1.6" }}>
          Thank you for choosing ShopNest. We have received your order and our logistics team is preparing it for shipment.
        </p>

        {orderId && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              marginTop: "16px",
              padding: "8px 16px",
              background: "#1e1e24",
              border: "1px solid #27272a",
              borderRadius: "30px",
              fontSize: "0.9rem",
              color: "#e4e4e7",
            }}
          >
            <span>Order Reference:</span>
            <strong style={{ color: "#f97316" }}>{orderId}</strong>
          </div>
        )}
      </div>

      {/* Details Box */}
      <div
        style={{
          background: "#18181b",
          border: "1px solid #27272a",
          borderRadius: "14px",
          padding: "24px",
          marginBottom: "32px",
        }}
      >
        <h3
          style={{
            fontSize: "1.1rem",
            color: "#fff",
            margin: "0 0 16px 0",
            paddingBottom: "10px",
            borderBottom: "1px solid #27272a",
          }}
        >
          Order Overview
        </h3>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
          <div>
            <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block" }}>Payment Method</span>
            <span style={{ color: "#fff", fontWeight: "600", fontSize: "0.95rem" }}>
              {paymentMethod === "COD"
                ? "💵 Cash on Delivery"
                : paymentMethod === "TestCard"
                ? "⚡ Instant Test Card (Paid)"
                : "💳 Razorpay Gateway (Paid)"}
            </span>
          </div>

          <div>
            <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block" }}>Order Status</span>
            <span
              style={{
                display: "inline-block",
                background: "rgba(16, 185, 129, 0.15)",
                color: "#10b981",
                padding: "2px 10px",
                borderRadius: "20px",
                fontSize: "0.85rem",
                fontWeight: "600",
                marginTop: "2px",
              }}
            >
              Processing
            </span>
          </div>
        </div>

        {/* Address if available */}
        {order?.address && (
          <div style={{ marginBottom: "20px" }}>
            <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block" }}>Delivery Address</span>
            <p style={{ color: "#d4d4d8", fontSize: "0.9rem", margin: "4px 0 0", lineHeight: "1.5" }}>
              {order.address.fullName}, {order.address.street}, {order.address.city} - {order.address.postalCode}, {order.address.country}
            </p>
          </div>
        )}

        {/* Items summary */}
        {order?.items && order.items.length > 0 && (
          <div style={{ borderTop: "1px solid #27272a", paddingTop: "14px" }}>
            <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block", marginBottom: "8px" }}>Items</span>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {order.items.map((it, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", color: "#d4d4d8" }}>
                  <span>
                    {it.productId?.name || "Product"} × {it.qty}
                  </span>
                  <span style={{ color: "#fff", fontWeight: "500" }}>₹{((it.price || 0) * it.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Total Amount */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "16px",
            paddingTop: "14px",
            borderTop: "1px solid #27272a",
          }}
        >
          <span style={{ color: "#fff", fontWeight: "600" }}>Total Amount:</span>
          <span style={{ color: "#f97316", fontSize: "1.3rem", fontWeight: "700" }}>
            ₹{(totalAmount || order?.totalAmount || 0).toFixed(2)}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <Link to="/profile" className="btn" style={{ padding: "14px 28px", textDecoration: "none" }}>
          View My Orders
        </Link>
        <Link
          to="/shop"
          style={{
            padding: "14px 28px",
            borderRadius: "8px",
            border: "1px solid #3f3f46",
            background: "#27272a",
            color: "#fff",
            textDecoration: "none",
            display: "inline-block",
            fontWeight: "600",
            transition: "background 0.2s",
          }}
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
