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

const ReturnPolicy = () => {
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
        Return & Refund Policy
      </h1>

      <p style={{ fontSize: "1.05rem", color: "#d4d4d8", marginBottom: "24px" }}>
        At ShopNest, we stand firmly behind the quality of every product in our catalog. If for any reason
        you are not completely satisfied with your purchase, you may initiate a return or replacement within
        7 days of order delivery.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginTop: "30px" }}>
        <div style={{ background: "#18181b", padding: "24px", borderRadius: "12px", border: "1px solid #27272a" }}>
          <h3 style={{ color: "#f97316", margin: "0 0 10px 0", fontSize: "1.15rem" }}>
            1. Eligibility for Returns
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem" }}>
            To qualify for a return or replacement, the item must be unused, in the same pristine condition
            as received, and in its original retail packaging with tags and warranty seals intact. Proof of
            purchase or order number is required.
          </p>
        </div>

        <div style={{ background: "#18181b", padding: "24px", borderRadius: "12px", border: "1px solid #27272a" }}>
          <h3 style={{ color: "#f97316", margin: "0 0 10px 0", fontSize: "1.15rem" }}>
            2. Refund Processing Timeframe
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem" }}>
            Once your returned package is received and inspected at our fulfillment center, an automated email
            confirmation is issued. Approved refunds are credited directly to your original payment method
            within 5–7 business days. For Cash on Delivery orders, refunds are issued via direct UPI or bank transfer.
          </p>
        </div>

        <div style={{ background: "#18181b", padding: "24px", borderRadius: "12px", border: "1px solid #27272a" }}>
          <h3 style={{ color: "#f97316", margin: "0 0 10px 0", fontSize: "1.15rem" }}>
            3. Non-Returnable Items
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem" }}>
            Certain categories such as perishable goods, digital downloads, custom software keys, and intimate
            apparel are exempt from standard returns due to hygiene and software licensing policies.
          </p>
        </div>

        <div style={{ background: "#18181b", padding: "24px", borderRadius: "12px", border: "1px solid #27272a" }}>
          <h3 style={{ color: "#f97316", margin: "0 0 10px 0", fontSize: "1.15rem" }}>
            4. Hassle-Free Exchange
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem" }}>
            Received a damaged or defective item? We provide free doorstep pickups and express replacements
            at zero additional shipping charge.
          </p>
        </div>
      </div>

      <div style={{ marginTop: "36px", textAlign: "center" }}>
        <Link to="/shop" className="btn" style={{ padding: "12px 28px" }}>
          Continue Shopping 🛍️
        </Link>
      </div>
    </div>
  );
};

export default ReturnPolicy;