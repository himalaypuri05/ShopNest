import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../redux/cartSlice";
import { apiUrl } from "../utils/api";
import "../styles/product.css";

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(apiUrl(`/api/products/${id}`));
        const data = await res.json();
        setProduct(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const imageUrl = Array.isArray(product?.imageUrl)
    ? product.imageUrl[0]
    : product?.imageUrl || "/shopNest.jpg";

  const handleAddToCart = () => {
    if (product) {
      dispatch(
        addToCart({
          productID: product._id,
          name: product.name,
          price: product.price,
          imageUrl: imageUrl,
          qty: qty,
        })
      );
      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 4000);
    }
  };

  if (loading)
    return (
      <div style={{ textAlign: "center", margin: "100px", color: "#f97316", fontSize: "1.2rem" }}>
        Loading Product...
      </div>
    );

  if (!product)
    return (
      <div style={{ textAlign: "center", margin: "100px", color: "#ef4444", fontSize: "1.2rem" }}>
        Product Not Found
      </div>
    );

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      {/* Breadcrumb Navigation */}
      <div style={{ color: "#a1a1aa", marginBottom: "24px", fontSize: "0.95rem" }}>
        <Link to="/" style={{ color: "#f97316" }}>
          Home
        </Link>{" "}
        /{" "}
        <Link to="/shop" style={{ color: "#f97316" }}>
          Shop
        </Link>{" "}
        / <span style={{ color: "#a1a1aa" }}>{product.category || "General"}</span> /{" "}
        <span style={{ color: "#fff" }}>{product.name}</span>
      </div>

      {/* Added to cart toast notification */}
      {addedNotice && (
        <div
          style={{
            background: "rgba(16, 185, 129, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.4)",
            borderRadius: "12px",
            padding: "16px 20px",
            marginBottom: "24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            boxShadow: "0 4px 20px rgba(16, 185, 129, 0.2)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#34d399", fontWeight: "600" }}>
            <span>✓</span>
            <span>Added {qty} × "{product.name}" to your shopping cart!</span>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <Link
              to="/cart"
              style={{
                background: "#10b981",
                color: "#fff",
                padding: "8px 16px",
                borderRadius: "6px",
                fontWeight: "600",
                fontSize: "0.88rem",
                textDecoration: "none",
              }}
            >
              View Cart →
            </Link>
            <Link
              to="/checkout"
              style={{
                background: "#f97316",
                color: "#fff",
                padding: "8px 16px",
                borderRadius: "6px",
                fontWeight: "600",
                fontSize: "0.88rem",
                textDecoration: "none",
              }}
            >
              Checkout Now
            </Link>
          </div>
        </div>
      )}

      <div className="product-detail">
        {/* Left: Image */}
        <div className="detail-image-container">
          <img
            src={imageUrl}
            alt={product.name}
            className="detail-image"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/shopNest.jpg";
            }}
          />
        </div>

        {/* Right: Info */}
        <div className="detail-info">
          {product.category && (
            <span
              style={{
                display: "inline-block",
                background: "rgba(249, 115, 22, 0.12)",
                color: "#f97316",
                padding: "4px 12px",
                borderRadius: "20px",
                fontSize: "0.82rem",
                fontWeight: "600",
                width: "fit-content",
                marginBottom: "12px",
              }}
            >
              {product.category}
            </span>
          )}

          <h2>{product.name}</h2>

          <div className="detail-price">
            ${typeof product.price === "number" ? product.price.toFixed(2) : product.price}
          </div>

          <div style={{ marginBottom: "25px" }}>
            <h4 style={{ color: "#fff", marginBottom: "8px", fontSize: "1.05rem" }}>
              Product Description
            </h4>
            <p style={{ color: "#a1a1aa", lineHeight: "1.8", fontSize: "1rem" }}>
              {product.description}
            </p>
          </div>

          {/* Action Row */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
            {/* Quantity Picker */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#09090b",
                borderRadius: "10px",
                border: "1px solid #27272a",
                height: "52px",
              }}
            >
              <button
                type="button"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                style={{
                  background: "transparent",
                  color: "#fff",
                  border: "none",
                  width: "44px",
                  height: "100%",
                  fontSize: "1.3rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                −
              </button>
              <span
                style={{
                  minWidth: "36px",
                  textAlign: "center",
                  color: "#fff",
                  fontWeight: "700",
                  fontSize: "1.1rem",
                }}
              >
                {qty}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQty((prev) => (product?.stock ? Math.min(product.stock, prev + 1) : prev + 1))
                }
                style={{
                  background: "transparent",
                  color: "#fff",
                  border: "none",
                  width: "44px",
                  height: "100%",
                  fontSize: "1.3rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="btn"
              style={{
                flexGrow: "1",
                padding: "16px 28px",
                fontSize: "1.1rem",
                opacity: product.stock <= 0 ? 0.5 : 1,
                cursor: product.stock <= 0 ? "not-allowed" : "pointer",
              }}
            >
              Add to Shopping Cart 🛒
            </button>
          </div>

          <p
            style={{
              marginTop: "20px",
              color: product.stock > 0 ? "#10b981" : "#ef4444",
              fontWeight: "600",
              fontSize: "0.95rem",
            }}
          >
            {product.stock > 0
              ? `● In Stock (${product.stock} units available)`
              : "● Temporarily Out of Stock"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
