import React, { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import { apiUrl } from "../utils/api";
import "../styles/product.css";

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(apiUrl("/api/products"));
        const data = await res.json();
        if (Array.isArray(data)) {
          setProducts(data);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const categories = ["All", ...new Set(products.map((p) => p.category).filter(Boolean))];

  // Filtering
  const filteredProducts = products
    .filter((p) => {
      const matchCategory = selectedCategory === "All" || p.category === selectedCategory;
      const matchSearch =
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.description?.toLowerCase().includes(search.toLowerCase());
      return matchCategory && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return (a.price || 0) - (b.price || 0);
      if (sortBy === "price-high") return (b.price || 0) - (a.price || 0);
      if (sortBy === "name-az") return (a.name || "").localeCompare(b.name || "");
      return 0;
    });

  return (
    <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "30px 20px" }}>
      {/* Title & Stats */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "28px",
          paddingBottom: "20px",
          borderBottom: "1px solid #27272a",
        }}
      >
        <div>
          <h1 style={{ fontSize: "2.4rem", color: "#fff", marginBottom: "8px", fontWeight: "800" }}>
            Explore All Products
          </h1>
          <p style={{ color: "#a1a1aa", margin: 0, fontSize: "1rem" }}>
            Showing <strong style={{ color: "#f97316" }}>{filteredProducts.length}</strong> available items
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
          {/* Search Bar */}
          <div style={{ position: "relative" }}>
            <input
              type="text"
              placeholder="Search by title or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                padding: "12px 18px",
                borderRadius: "10px",
                border: "1px solid #27272a",
                background: "#141416",
                color: "#fff",
                outline: "none",
                minWidth: "260px",
                fontSize: "0.95rem",
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "transparent",
                  border: "none",
                  color: "#a1a1aa",
                  cursor: "pointer",
                  fontSize: "1rem",
                }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: "12px 18px",
              borderRadius: "10px",
              border: "1px solid #27272a",
              background: "#141416",
              color: "#fff",
              outline: "none",
              cursor: "pointer",
              fontSize: "0.95rem",
            }}
          >
            <option value="default">Sort: Default</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name-az">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginBottom: "36px",
        }}
      >
        {categories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: "8px 18px",
                borderRadius: "30px",
                border: `1px solid ${isActive ? "#f97316" : "#27272a"}`,
                background: isActive ? "linear-gradient(135deg, #f97316 0%, #ea580c 100%)" : "#141416",
                color: isActive ? "#fff" : "#a1a1aa",
                fontWeight: isActive ? "600" : "500",
                fontSize: "0.9rem",
                cursor: "pointer",
                transition: "all 0.2s ease",
                boxShadow: isActive ? "0 4px 15px rgba(234, 88, 12, 0.35)" : "none",
              }}
            >
              {cat}
            </button>
          );
        })}

        {(selectedCategory !== "All" || search || sortBy !== "default") && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearch("");
              setSortBy("default");
            }}
            style={{
              padding: "8px 16px",
              borderRadius: "30px",
              border: "1px dashed #71717a",
              background: "transparent",
              color: "#a1a1aa",
              fontSize: "0.85rem",
              cursor: "pointer",
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Product List */}
      {loading ? (
        <div style={{ textAlign: "center", margin: "80px 0", color: "#f97316", fontSize: "1.15rem" }}>
          Loading products...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            margin: "60px auto",
            maxWidth: "500px",
            padding: "50px 30px",
            background: "#141416",
            borderRadius: "16px",
            border: "1px solid #27272a",
          }}
        >
          <div style={{ fontSize: "2.8rem", marginBottom: "16px" }}>🔍</div>
          <h3 style={{ color: "#fff", marginBottom: "8px", fontSize: "1.3rem" }}>No Products Found</h3>
          <p style={{ color: "#a1a1aa", marginBottom: "20px" }}>
            No products match your current search and category criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearch("");
            }}
            className="btn"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {filteredProducts.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Shop;
