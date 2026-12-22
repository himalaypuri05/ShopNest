import React from "react";
import { Link } from "react-router-dom";

const About = () => {
  const containerStyle = {
    maxWidth: "900px",
    margin: "40px auto",
    padding: "48px 36px",
    background: "#141416",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "20px",
    boxShadow: "0 16px 50px rgba(0, 0, 0, 0.6)",
    textAlign: "center",
  };

  const socialBtnStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px 24px",
    background: "#1e1e24",
    color: "#fff",
    borderRadius: "10px",
    textDecoration: "none",
    fontWeight: "600",
    fontSize: "0.95rem",
    transition: "all 0.25s ease",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  };

  return (
    <div style={containerStyle}>
      <div style={{ marginBottom: "20px", textAlign: "left" }}>
        <Link to="/" style={{ color: "#f97316", textDecoration: "none", fontSize: "0.95rem" }}>
          ← Back to Store
        </Link>
      </div>

      <img
        src="/dp.jpg"
        alt="Himalay Puri"
        style={{
          width: "160px",
          height: "160px",
          borderRadius: "50%",
          objectFit: "cover",
          border: "4px solid #f97316",
          marginBottom: "24px",
          boxShadow: "0 0 30px rgba(249, 115, 22, 0.4)",
        }}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = "/shopNest.jpg";
        }}
      />

      <h1 style={{ fontSize: "2.5rem", marginBottom: "8px", color: "#fff", fontWeight: "800" }}>
        About ShopNest
      </h1>
      <h2
        style={{
          fontSize: "1.3rem",
          color: "#f97316",
          marginBottom: "20px",
          fontWeight: "600",
          WebkitTextFillColor: "initial",
        }}
      >
        Engineered by Himalay Puri
      </h2>

      <p
        style={{
          color: "#a1a1aa",
          fontSize: "1.1rem",
          lineHeight: "1.8",
          maxWidth: "680px",
          margin: "0 auto 36px auto",
        }}
      >
        ShopNest is a modern, full-stack e-commerce ecosystem built from the ground up to showcase clean
        architecture, responsive design, resilient payment pipelines (Cash on Delivery, Instant Test Cards,
        and Razorpay), and comprehensive administrative store controls.
      </p>

      {/* Highlights Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px",
          marginBottom: "36px",
          textAlign: "left",
        }}
      >
        <div style={{ background: "#18181b", padding: "20px", borderRadius: "12px", border: "1px solid #27272a" }}>
          <div style={{ fontSize: "1.5rem", marginBottom: "8px" }}>⚡</div>
          <h4 style={{ color: "#fff", margin: "0 0 6px 0", fontSize: "1rem" }}>Vite + React 18</h4>
          <p style={{ color: "#71717a", margin: 0, fontSize: "0.85rem" }}>
            Lightning-fast HMR and bundle optimization with Redux Toolkit state management.
          </p>
        </div>

        <div style={{ background: "#18181b", padding: "20px", borderRadius: "12px", border: "1px solid #27272a" }}>
          <div style={{ fontSize: "1.5rem", marginBottom: "8px" }}>🛡️</div>
          <h4 style={{ color: "#fff", margin: "0 0 6px 0", fontSize: "1rem" }}>Secure Backend</h4>
          <p style={{ color: "#71717a", margin: 0, fontSize: "0.85rem" }}>
            Node.js, Express, MongoDB Mongoose, and JWT token authentication.
          </p>
        </div>

        <div style={{ background: "#18181b", padding: "20px", borderRadius: "12px", border: "1px solid #27272a" }}>
          <div style={{ fontSize: "1.5rem", marginBottom: "8px" }}>💳</div>
          <h4 style={{ color: "#fff", margin: "0 0 6px 0", fontSize: "1rem" }}>Flexible Checkout</h4>
          <p style={{ color: "#71717a", margin: 0, fontSize: "0.85rem" }}>
            Cash on Delivery, instant testing sandbox, and gateway-ready architectures.
          </p>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "14px" }}>
        <a
          href="https://portfolio-psi-inky-pymdlxemi0.vercel.app/"
          target="_blank"
          rel="noreferrer"
          style={socialBtnStyle}
        >
          🌐 Portfolio
        </a>
        <a
          href="https://github.com/himalaypuri05/"
          target="_blank"
          rel="noreferrer"
          style={{ ...socialBtnStyle, background: "rgba(239, 68, 68, 0.15)", borderColor: "rgba(239, 68, 68, 0.4)", color: "#ef4444" }}
        >
          🐙 GitHub
        </a>
        <a
          href="https://www.linkedin.com/in/himalaypuri05/"
          target="_blank"
          rel="noreferrer"
          style={{ ...socialBtnStyle, background: "rgba(59, 130, 246, 0.15)", borderColor: "rgba(59, 130, 246, 0.4)", color: "#60a5fa" }}
        >
          💼 LinkedIn
        </a>
      </div>
    </div>
  );
};

export default About;