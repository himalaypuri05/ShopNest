import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer
      style={{
        background: "#0d0d10",
        borderTop: "1px solid rgba(255, 255, 255, 0.06)",
        padding: "60px 20px 30px",
        marginTop: "80px",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "40px",
          marginBottom: "40px",
        }}
      >
        {/* Brand Col */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
            <img
              src="/shopNest.jpg"
              alt="ShopNest"
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid #f97316",
              }}
            />
            <h3 style={{ color: "#fff", fontSize: "1.3rem", margin: 0, fontWeight: "700" }}>ShopNest</h3>
          </div>
          <p style={{ color: "#a1a1aa", fontSize: "0.9rem", lineHeight: "1.6", margin: "0 0 16px 0" }}>
            Your one-stop destination for curated premium lifestyle essentials, cutting-edge electronics, and modern fashion.
          </p>
          <div style={{ display: "flex", gap: "10px" }}>
            <span
              style={{
                background: "rgba(249, 115, 22, 0.1)",
                color: "#f97316",
                fontSize: "0.75rem",
                padding: "4px 10px",
                borderRadius: "20px",
                fontWeight: "600",
              }}
            >
              MERN Stack
            </span>
            <span
              style={{
                background: "rgba(16, 185, 129, 0.1)",
                color: "#10b981",
                fontSize: "0.75rem",
                padding: "4px 10px",
                borderRadius: "20px",
                fontWeight: "600",
              }}
            >
              COD & Online Ready
            </span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{ color: "#fff", fontSize: "1rem", marginBottom: "16px", fontWeight: "600" }}>
            Shop & Explore
          </h4>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
            <li>
              <Link to="/shop" style={{ color: "#a1a1aa", fontSize: "0.9rem", textDecoration: "none" }}>
                All Products
              </Link>
            </li>
            <li>
              <Link to="/cart" style={{ color: "#a1a1aa", fontSize: "0.9rem", textDecoration: "none" }}>
                Shopping Cart
              </Link>
            </li>
            <li>
              <Link to="/profile" style={{ color: "#a1a1aa", fontSize: "0.9rem", textDecoration: "none" }}>
                My Orders & Profile
              </Link>
            </li>
          </ul>
        </div>

        {/* Company & Support */}
        <div>
          <h4 style={{ color: "#fff", fontSize: "1rem", marginBottom: "16px", fontWeight: "600" }}>
            Customer Care
          </h4>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
            <li>
              <Link to="/about" style={{ color: "#a1a1aa", fontSize: "0.9rem", textDecoration: "none" }}>
                About Us
              </Link>
            </li>
            <li>
              <Link to="/return" style={{ color: "#a1a1aa", fontSize: "0.9rem", textDecoration: "none" }}>
                Return & Refund Policy
              </Link>
            </li>
            <li>
              <Link to="/disclaimer" style={{ color: "#a1a1aa", fontSize: "0.9rem", textDecoration: "none" }}>
                Legal Disclaimer
              </Link>
            </li>
          </ul>
        </div>

        {/* Payment & Security */}
        <div>
          <h4 style={{ color: "#fff", fontSize: "1rem", marginBottom: "16px", fontWeight: "600" }}>
            Payment & Security
          </h4>
          <p style={{ color: "#a1a1aa", fontSize: "0.85rem", lineHeight: "1.5", marginBottom: "12px" }}>
            We support flexible payment choices: Cash on Delivery, Instant Test Mode, and Razorpay Online Gateway.
          </p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <span style={{ background: "#1f1f23", border: "1px solid #27272a", padding: "4px 8px", borderRadius: "6px", fontSize: "0.75rem", color: "#e4e4e7" }}>
              💵 Cash on Delivery
            </span>
            <span style={{ background: "#1f1f23", border: "1px solid #27272a", padding: "4px 8px", borderRadius: "6px", fontSize: "0.75rem", color: "#e4e4e7" }}>
              ⚡ Instant Test Card
            </span>
            <span style={{ background: "#1f1f23", border: "1px solid #27272a", padding: "4px 8px", borderRadius: "6px", fontSize: "0.75rem", color: "#e4e4e7" }}>
              💳 Razorpay Gateway
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          paddingTop: "24px",
          borderTop: "1px solid rgba(255, 255, 255, 0.05)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          color: "#71717a",
          fontSize: "0.85rem",
        }}
      >
        <div>
          © {new Date().getFullYear()} <strong style={{ color: "#fff" }}>ShopNest</strong>. All rights reserved.
        </div>
        <div>
          Engineered with MERN Stack • React 18 & Vite
        </div>
      </div>
    </footer>
  );
};

export default Footer;
