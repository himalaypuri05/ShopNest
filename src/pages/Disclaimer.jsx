import React from "react";
import { Link } from "react-router-dom";

const textualStyle = {
  maxWidth: "900px",
  margin: "40px auto",
  padding: "44px",
  background: "#141416",
  borderRadius: "16px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: "0 10px 40px rgba(0, 0, 0, 0.5)",
  lineHeight: "1.8",
  color: "#a1a1aa",
};

const Disclaimer = () => {
  return (
    <div style={textualStyle}>
      <div style={{ marginBottom: "20px" }}>
        <Link to="/" style={{ color: "#f97316", textDecoration: "none", fontSize: "0.95rem" }}>
          ← Back to Store Home
        </Link>
      </div>

      <h1
        style={{
          color: "#fff",
          fontSize: "2.2rem",
          marginBottom: "16px",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          paddingBottom: "16px",
        }}
      >
        Legal & Site Disclaimer
      </h1>

      <p style={{ fontSize: "1.05rem", color: "#d4d4d8", marginBottom: "24px" }}>
        The data, interfaces, and graphical components represented across the ShopNest domain act as a
        production-grade full stack e-commerce demonstration platform. This application models rigorous MERN
        application architectures for demonstrative and portfolio engineering purposes.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginTop: "30px" }}>
        <div style={{ background: "#18181b", padding: "24px", borderRadius: "12px", border: "1px solid #27272a" }}>
          <h3 style={{ color: "#f97316", margin: "0 0 10px 0", fontSize: "1.15rem" }}>
            1. Accuracy of Materials & Catalog Data
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem" }}>
            The materials and product listings spanning the ShopNest interface may include demonstration
            imagery and representative product descriptions. Product prices, reviews, and stock matrices are
            safely managed through a dedicated MongoDB database and demonstrate complete cart-to-order lifecycles.
          </p>
        </div>

        <div style={{ background: "#18181b", padding: "24px", borderRadius: "12px", border: "1px solid #27272a" }}>
          <h3 style={{ color: "#f97316", margin: "0 0 10px 0", fontSize: "1.15rem" }}>
            2. Payment Modes & Security
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem" }}>
            Payment workflows include Cash on Delivery (COD) and Instant Sandbox Test Card simulations for
            order processing without requiring live credit cards. When Razorpay is active, transactions are
            processed via standard test sandbox keys.
          </p>
        </div>

        <div style={{ background: "#18181b", padding: "24px", borderRadius: "12px", border: "1px solid #27272a" }}>
          <h3 style={{ color: "#f97316", margin: "0 0 10px 0", fontSize: "1.15rem" }}>
            3. Intellectual Property
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem" }}>
            Product trademarks, brand names, and imagery belong to their respective owners. ShopNest is
            engineered and maintained by Himalay Puri.
          </p>
        </div>
      </div>

      <p style={{ marginTop: "36px", fontStyle: "italic", fontSize: "0.88rem", color: "#71717a", textAlign: "center" }}>
        Last updated: {new Date().getFullYear()} • ShopNest Platform
      </p>
    </div>
  );
};

export default Disclaimer;