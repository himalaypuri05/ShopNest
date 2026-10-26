import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { apiUrl } from "../utils/api";
import "../styles/product.css";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(apiUrl("/api/products"));
        const data = await res.json();
        if (Array.isArray(data)) {
          setProducts(data.slice(0, 8)); // Top 8 featured products
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="home-container">
      {/* Hero Banner */}
      <div className="hero-banner">
        <div
          style={{
            display: "inline-block",
            padding: "6px 16px",
            background: "rgba(249, 115, 22, 0.15)",
            border: "1px solid rgba(249, 115, 22, 0.35)",
            borderRadius: "30px",
            color: "#f97316",
            fontSize: "0.85rem",
            fontWeight: "700",
            letterSpacing: "0.5px",
            marginBottom: "16px",
            textTransform: "uppercase",
          }}
        >
          ✨ Premium MERN E-Commerce
        </div>

        <h1>Elevate Your Lifestyle with ShopNest</h1>
        <p>
          Discover curated collections of top-tier electronics, fashion, and lifestyle essentials.
          Fast delivery, encrypted checkout, and premium quality guaranteed.
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: "16px", flexWrap: "wrap" }}>
          <Link to="/shop" className="btn" style={{ padding: "14px 32px", fontSize: "1.05rem" }}>
            Explore Catalog →
          </Link>
          <Link
            to="/shop"
            style={{
              padding: "14px 28px",
              borderRadius: "8px",
              border: "1px solid #3f3f46",
              background: "#27272a",
              color: "#fff",
              fontWeight: "600",
              fontSize: "1.05rem",
              transition: "background 0.2s",
            }}
          >
            Trending Deals
          </Link>
        </div>
      </div>

      {/* Value Propositions / Features Bar */}
      <div className="features-bar">
        <div className="feature-box">
          <div className="feature-icon">🚚</div>
          <div>
            <div className="feature-title">Fast & Free Shipping</div>
            <p className="feature-desc">On orders over ₹499 across India</p>
          </div>
        </div>

        <div className="feature-box">
          <div className="feature-icon">🔒</div>
          <div>
            <div className="feature-title">Secure & Encrypted</div>
            <p className="feature-desc">COD & online gateway protection</p>
          </div>
        </div>

        <div className="feature-box">
          <div className="feature-icon">⚡</div>
          <div>
            <div className="feature-title">24/7 Dedicated Support</div>
            <p className="feature-desc">Instant customer assistance</p>
          </div>
        </div>

        <div className="feature-box">
          <div className="feature-icon">🔄</div>
          <div>
            <div className="feature-title">Easy 7-Day Returns</div>
            <p className="feature-desc">Hassle-free replacement policy</p>
          </div>
        </div>
      </div>

      {/* Featured Products Section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "2rem", color: "#fff", margin: "0 0 4px 0" }}>Featured Products</h2>
          <p style={{ color: "#a1a1aa", margin: 0, fontSize: "0.95rem" }}>Handpicked items our customers love</p>
        </div>

        <Link
          to="/shop"
          style={{
            color: "#f97316",
            fontWeight: "600",
            fontSize: "0.95rem",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          View All Products →
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", margin: "60px 0", color: "#f97316", fontSize: "1.1rem" }}>
          Loading products...
        </div>
      ) : products.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            margin: "40px 0",
            padding: "50px",
            background: "#141416",
            borderRadius: "16px",
            border: "1px solid #27272a",
            color: "#a1a1aa",
          }}
        >
          No products found. Please check back later.
        </div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;