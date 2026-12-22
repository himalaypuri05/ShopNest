import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../utils/api";

const AdminProducts = () => {
  const { user, token } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();

  const authToken = token || user?.token || localStorage.getItem("token");

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/");
      return;
    }

    const fetchProducts = async () => {
      try {
        const res = await fetch(apiUrl("/api/products"));
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [user, navigate]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setDeletingId(id);
      try {
        const res = await fetch(apiUrl(`/api/products/${id}`), {
          method: "DELETE",
          headers: {
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
        });
        if (res.ok) {
          setProducts(products.filter((p) => p._id !== id));
        } else {
          alert("Failed to delete product");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setDeletingId(null);
      }
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: "1280px", margin: "40px auto", padding: "0 20px" }}>
      {/* Breadcrumb */}
      <div style={{ marginBottom: "16px" }}>
        <Link
          to="/admin"
          style={{
            color: "#f97316",
            textDecoration: "none",
            fontSize: "0.95rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          ← Back to Admin Dashboard
        </Link>
      </div>

      {/* Header & Controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "24px",
          paddingBottom: "16px",
          borderBottom: "1px solid #27272a",
        }}
      >
        <div>
          <h2 style={{ color: "#fff", margin: "0 0 4px 0", fontSize: "1.8rem", fontWeight: "700" }}>
            Product Catalog ({products.length})
          </h2>
          <p style={{ color: "#a1a1aa", margin: 0, fontSize: "0.95rem" }}>
            View, edit inventory, and update items live
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Search by title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "10px 16px",
              background: "#141416",
              border: "1px solid #27272a",
              borderRadius: "8px",
              color: "#fff",
              outline: "none",
              fontSize: "0.9rem",
              minWidth: "220px",
            }}
          />
          <Link to="/admin/add-product" className="btn" style={{ padding: "10px 20px", fontSize: "0.95rem" }}>
            ➕ Add Product
          </Link>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", margin: "60px 0", color: "#f97316" }}>
          Loading catalog...
        </div>
      ) : (
        <div
          style={{
            background: "#141416",
            borderRadius: "16px",
            border: "1px solid rgba(255,255,255,0.06)",
            overflow: "hidden",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#18181b", borderBottom: "1px solid #27272a" }}>
                  <th style={thStyle}>PRODUCT</th>
                  <th style={thStyle}>PRICE</th>
                  <th style={thStyle}>CATEGORY</th>
                  <th style={thStyle}>STOCK</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ padding: "40px", textAlign: "center", color: "#71717a" }}>
                      No matching products found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((product) => {
                    const img = Array.isArray(product.imageUrl) ? product.imageUrl[0] : product.imageUrl;
                    return (
                      <tr
                        key={product._id}
                        style={{
                          borderBottom: "1px solid #27272a",
                          transition: "background 0.2s",
                        }}
                      >
                        <td style={tdStyle}>
                          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                            <img
                              src={img || "/shopNest.jpg"}
                              alt={product.name}
                              style={{
                                width: "48px",
                                height: "48px",
                                borderRadius: "8px",
                                objectFit: "cover",
                                border: "1px solid #27272a",
                              }}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "/shopNest.jpg";
                              }}
                            />
                            <div>
                              <div style={{ color: "#fff", fontWeight: "600", fontSize: "0.95rem" }}>
                                {product.name}
                              </div>
                              <div style={{ color: "#71717a", fontSize: "0.78rem" }}>
                                ID: {product._id?.substring(0, 10)}...
                              </div>
                            </div>
                          </div>
                        </td>

                        <td style={tdStyle}>
                          <strong style={{ color: "#f97316", fontSize: "1rem" }}>
                            ₹{typeof product.price === "number" ? product.price.toFixed(2) : product.price}
                          </strong>
                        </td>

                        <td style={tdStyle}>
                          <span
                            style={{
                              background: "#27272a",
                              color: "#d4d4d8",
                              padding: "4px 10px",
                              borderRadius: "12px",
                              fontSize: "0.82rem",
                              fontWeight: "500",
                            }}
                          >
                            {product.category || "General"}
                          </span>
                        </td>

                        <td style={tdStyle}>
                          <span
                            style={{
                              color: product.stock > 10 ? "#10b981" : product.stock > 0 ? "#f59e0b" : "#ef4444",
                              fontWeight: "600",
                              fontSize: "0.9rem",
                            }}
                          >
                            {product.stock > 0 ? `${product.stock} in stock` : "Out of Stock"}
                          </span>
                        </td>

                        <td style={{ ...tdStyle, textAlign: "right" }}>
                          <div style={{ display: "inline-flex", gap: "8px" }}>
                            <Link
                              to={`/admin/product/${product._id}`}
                              style={{
                                background: "#27272a",
                                color: "#60a5fa",
                                border: "1px solid rgba(96, 165, 250, 0.3)",
                                padding: "6px 14px",
                                borderRadius: "6px",
                                textDecoration: "none",
                                fontSize: "0.85rem",
                                fontWeight: "600",
                              }}
                            >
                              📝 Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDelete(product._id)}
                              disabled={deletingId === product._id}
                              style={{
                                background: "rgba(239, 68, 68, 0.15)",
                                color: "#ef4444",
                                border: "1px solid rgba(239, 68, 68, 0.4)",
                                padding: "6px 12px",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "0.85rem",
                                fontWeight: "600",
                              }}
                            >
                              {deletingId === product._id ? "..." : "🗑 Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const thStyle = {
  padding: "16px 20px",
  textAlign: "left",
  fontSize: "0.82rem",
  color: "#a1a1aa",
  fontWeight: "700",
  letterSpacing: "0.5px",
};

const tdStyle = {
  padding: "16px 20px",
  textAlign: "left",
};

export default AdminProducts;