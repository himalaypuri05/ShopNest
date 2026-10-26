import React from "react";
import { Link } from "react-router-dom";
import "../styles/product.css";

const ProductCard = ({ product }) => {
  const imageUrl = Array.isArray(product?.imageUrl)
    ? product.imageUrl[0]
    : product?.imageUrl;

  return (
    <div className="product-card">
      <div className="product-image-wrapper">
        {product?.category && (
          <span className="product-category-tag">{product.category}</span>
        )}
        <img
          src={imageUrl || "/shopNest.jpg"}
          alt={product?.name || "Product"}
          className="product-image"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/shopNest.jpg";
          }}
        />
      </div>
      <div className="product-info">
        <h3 className="product-name" title={product?.name}>
          {product?.name}
        </h3>
        <p className="product-price">
          ₹{typeof product?.price === "number" ? product.price.toFixed(2) : "0.00"}
        </p>
        <Link to={`/product/${product?._id}`} className="product-link">
          View Details →
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;