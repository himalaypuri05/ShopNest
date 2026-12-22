import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { apiUrl } from "../utils/api";

const AddProduct = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "Electronics",
    stock: "15",
    imageUrl: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const authToken = token || user?.token || localStorage.getItem("token");

  if (!user || user.role !== "admin") {
    navigate("/");
    return null;
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile && !formData.imageUrl) {
      setStatusMsg({ type: "error", text: "Please select an image file or provide an image URL" });
      return;
    }

    setLoading(true);
    setStatusMsg(null);

    const data = new FormData();
    data.append("name", formData.name);
    data.append("description", formData.description);
    data.append("price", formData.price);
    data.append("category", formData.category);
    data.append("stock", formData.stock);
    if (formData.imageUrl) {
      data.append("imageUrl", formData.imageUrl);
    }
    if (imageFile) {
      data.append("image", imageFile);
    }

    try {
      const res = await fetch(apiUrl("/api/products"), {
        method: "POST",
        headers: {
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: data,
      });
      const responseData = await res.json();

      if (res.ok) {
        setStatusMsg({ type: "success", text: "🎉 Product created successfully!" });
        setTimeout(() => {
          navigate("/admin/products");
        }, 1200);
      } else {
        setStatusMsg({ type: "error", text: responseData.message || "Error creating product" });
      }
    } catch (error) {
      console.error(error);
      setStatusMsg({ type: "error", text: "Network error occurred while creating product" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "700px", margin: "40px auto", padding: "0 20px" }}>
      <div style={{ marginBottom: "16px" }}>
        <Link
          to="/admin/products"
          style={{
            color: "#f97316",
            textDecoration: "none",
            fontSize: "0.95rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          ← Back to Manage Products
        </Link>
      </div>

      <div
        style={{
          background: "#141416",
          padding: "40px",
          borderRadius: "16px",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <span style={{ fontSize: "1.8rem" }}>📦</span>
          <h2 style={{ color: "#fff", margin: 0, fontSize: "1.8rem" }}>Add New Product</h2>
        </div>
        <p style={{ color: "#a1a1aa", fontSize: "0.95rem", marginBottom: "24px" }}>
          Create and publish a new item into the ShopNest catalog
        </p>

        {statusMsg && (
          <div
            style={{
              padding: "12px 18px",
              borderRadius: "8px",
              marginBottom: "20px",
              fontSize: "0.95rem",
              background: statusMsg.type === "success" ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              border: `1px solid ${statusMsg.type === "success" ? "#10b981" : "#ef4444"}`,
              color: statusMsg.type === "success" ? "#10b981" : "#ef4444",
            }}
          >
            {statusMsg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div>
            <label style={labelStyle}>Product Name *</label>
            <input
              type="text"
              placeholder="e.g. Ultra Noise-Cancelling Headphones"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Description *</label>
            <textarea
              placeholder="Detailed description of features, materials, and specs..."
              required
              rows="4"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={labelStyle}>Price (₹ INR) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="64.99"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Stock Quantity *</label>
              <input
                type="number"
                min="0"
                placeholder="10"
                required
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Category *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              style={inputStyle}
            >
              <option value="Electronics">Electronics</option>
              <option value="Footwear">Footwear</option>
              <option value="Accessories">Accessories</option>
              <option value="Home & Living">Home & Living</option>
              <option value="Clothing">Clothing</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Image Upload & Preview */}
          <div
            style={{
              padding: "20px",
              border: "1px dashed rgba(249, 115, 22, 0.4)",
              borderRadius: "12px",
              background: "rgba(249, 115, 22, 0.03)",
            }}
          >
            <label style={{ display: "block", marginBottom: "12px", color: "#e4e4e7", fontWeight: "600", fontSize: "0.95rem" }}>
              Product Image (Upload File or Cloudinary)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ color: "#fff", marginBottom: "12px" }}
            />

            <div style={{ marginTop: "10px" }}>
              <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block", marginBottom: "6px" }}>
                Or Image URL:
              </span>
              <input
                type="text"
                placeholder="https://images.unsplash.com/..."
                value={formData.imageUrl}
                onChange={(e) => {
                  setFormData({ ...formData, imageUrl: e.target.value });
                  if (!imageFile) setPreviewUrl(e.target.value);
                }}
                style={{ ...inputStyle, fontSize: "0.88rem" }}
              />
            </div>

            {previewUrl && (
              <div style={{ marginTop: "16px", display: "flex", alignItems: "center", gap: "14px" }}>
                <img
                  src={previewUrl}
                  alt="Preview"
                  style={{
                    width: "80px",
                    height: "80px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    border: "2px solid #f97316",
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/shopNest.jpg";
                  }}
                />
                <span style={{ color: "#10b981", fontSize: "0.85rem" }}>✓ Image selected for preview</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn"
            style={{
              marginTop: "10px",
              padding: "16px",
              fontSize: "1rem",
              fontWeight: "700",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Uploading & Publishing..." : "🚀 Publish Product to Catalog"}
          </button>
        </form>
      </div>
    </div>
  );
};

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  color: "#a1a1aa",
  fontSize: "0.9rem",
  fontWeight: "500",
};

const inputStyle = {
  width: "100%",
  padding: "14px 16px",
  background: "#09090b",
  border: "1px solid #27272a",
  borderRadius: "10px",
  color: "#fff",
  fontSize: "0.95rem",
  outline: "none",
  transition: "border-color 0.2s ease",
};

export default AddProduct;