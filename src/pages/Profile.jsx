import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { apiUrl } from "../utils/api";

const Profile = () => {
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState("orders"); // "orders" | "account"

  useEffect(() => {
    if (!user) return;

    const fetchMyOrders = async () => {
      setLoadingOrders(true);
      try {
        const authToken = token || localStorage.getItem("token");
        const res = await fetch(apiUrl("/api/orders/myorders"), {
          headers: {
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
        });
        if (res.ok) {
          const data = await res.json();
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Failed to fetch customer orders:", err);
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchMyOrders();
  }, [user, token]);

  if (!user) {
    return (
      <div
        style={{
          maxWidth: "500px",
          margin: "80px auto",
          padding: "50px 30px",
          textAlign: "center",
          background: "#141416",
          borderRadius: "16px",
          border: "1px solid #27272a",
        }}
      >
        <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🔒</div>
        <h2 style={{ color: "#fff", marginBottom: "12px" }}>Sign in to View Profile</h2>
        <p style={{ color: "#a1a1aa", marginBottom: "24px" }}>
          Please log in to check your order history and account details.
        </p>
        <button onClick={() => navigate("/login")} className="btn">
          Go to Login
        </button>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const s = (status || "processing").toLowerCase();
    let bg = "rgba(249, 115, 22, 0.15)";
    let color = "#f97316";

    if (s === "delivered") {
      bg = "rgba(16, 185, 129, 0.15)";
      color = "#10b981";
    } else if (s === "shipped") {
      bg = "rgba(59, 130, 246, 0.15)";
      color = "#60a5fa";
    } else if (s === "cancelled") {
      bg = "rgba(239, 68, 68, 0.15)";
      color = "#f87171";
    }

    return (
      <span
        style={{
          background: bg,
          color,
          padding: "4px 12px",
          borderRadius: "20px",
          fontSize: "0.8rem",
          fontWeight: "600",
          textTransform: "capitalize",
        }}
      >
        {s}
      </span>
    );
  };

  return (
    <div style={{ maxWidth: "1100px", margin: "40px auto", padding: "0 20px" }}>
      {/* Header Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, #18181b 0%, #1f1f23 100%)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: "16px",
          padding: "32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
          marginBottom: "32px",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.4)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "68px",
              height: "68px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.8rem",
              fontWeight: "700",
              boxShadow: "0 4px 20px rgba(234, 88, 12, 0.4)",
            }}
          >
            {user.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
              <h1 style={{ fontSize: "1.8rem", color: "#fff", margin: 0, fontWeight: "700" }}>
                {user.name}
              </h1>
              {user.role === "admin" && (
                <span
                  style={{
                    background: "rgba(249, 115, 22, 0.2)",
                    color: "#f97316",
                    fontSize: "0.75rem",
                    fontWeight: "700",
                    padding: "3px 8px",
                    borderRadius: "6px",
                    border: "1px solid rgba(249, 115, 22, 0.4)",
                  }}
                >
                  ADMIN
                </span>
              )}
            </div>
            <p style={{ color: "#a1a1aa", margin: 0, fontSize: "0.95rem" }}>{user.email}</p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          {user.role === "admin" && (
            <Link
              to="/admin"
              style={{
                background: "#27272a",
                border: "1px solid #3f3f46",
                color: "#fff",
                padding: "10px 18px",
                borderRadius: "8px",
                fontWeight: "600",
                fontSize: "0.9rem",
              }}
            >
              Admin Dashboard →
            </Link>
          )}
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            style={{
              background: "transparent",
              border: "1px solid #ef4444",
              color: "#f87171",
              padding: "10px 20px",
              borderRadius: "8px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#ef4444";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "#f87171";
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          borderBottom: "1px solid #27272a",
          marginBottom: "28px",
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          style={{
            background: "transparent",
            border: "none",
            borderBottom: activeTab === "orders" ? "2px solid #f97316" : "2px solid transparent",
            color: activeTab === "orders" ? "#fff" : "#a1a1aa",
            fontWeight: "600",
            fontSize: "1.05rem",
            padding: "12px 20px",
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          My Orders ({orders.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("account")}
          style={{
            background: "transparent",
            border: "none",
            borderBottom: activeTab === "account" ? "2px solid #f97316" : "2px solid transparent",
            color: activeTab === "account" ? "#fff" : "#a1a1aa",
            fontWeight: "600",
            fontSize: "1.05rem",
            padding: "12px 20px",
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          Account Details
        </button>
      </div>

      {/* Tab 1: Orders */}
      {activeTab === "orders" && (
        <div>
          {loadingOrders ? (
            <div style={{ textAlign: "center", padding: "60px", color: "#f97316" }}>
              Loading your orders...
            </div>
          ) : orders.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "60px 20px",
                background: "#141416",
                borderRadius: "16px",
                border: "1px solid #27272a",
              }}
            >
              <div style={{ fontSize: "2.5rem", marginBottom: "16px" }}>📦</div>
              <h3 style={{ color: "#fff", marginBottom: "8px", fontSize: "1.3rem" }}>
                No Orders Yet
              </h3>
              <p style={{ color: "#a1a1aa", marginBottom: "24px" }}>
                You haven't placed any orders with ShopNest yet. Check out our store!
              </p>
              <Link to="/shop" className="btn" style={{ textDecoration: "none" }}>
                Browse Catalog
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {orders.map((order) => (
                <div
                  key={order._id}
                  style={{
                    background: "#141416",
                    border: "1px solid #27272a",
                    borderRadius: "14px",
                    padding: "24px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                  }}
                >
                  {/* Order header row */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                      paddingBottom: "16px",
                      borderBottom: "1px solid #27272a",
                      marginBottom: "16px",
                    }}
                  >
                    <div>
                      <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block" }}>
                        ORDER PLACED
                      </span>
                      <strong style={{ color: "#fff", fontSize: "0.95rem" }}>
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </strong>
                    </div>

                    <div>
                      <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block" }}>
                        TOTAL
                      </span>
                      <strong style={{ color: "#f97316", fontSize: "1rem" }}>
                        ${(order.totalAmount || 0).toFixed(2)}
                      </strong>
                    </div>

                    <div>
                      <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block" }}>
                        PAYMENT
                      </span>
                      <span style={{ color: "#e4e4e7", fontSize: "0.9rem", fontWeight: "500" }}>
                        {order.paymentMethod === "COD"
                          ? "💵 Cash on Delivery"
                          : order.paymentMethod === "TestCard"
                          ? "⚡ Test Card"
                          : "💳 Razorpay"}
                      </span>
                    </div>

                    <div>
                      <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block", marginBottom: "4px" }}>
                        STATUS
                      </span>
                      {getStatusBadge(order.status)}
                    </div>
                  </div>

                  {/* Order Items */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {order.items?.map((item, idx) => {
                      const prod = item.productId || {};
                      const img = Array.isArray(prod.imageUrl)
                        ? prod.imageUrl[0]
                        : prod.imageUrl || "/shopNest.jpg";
                      return (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "14px",
                          }}
                        >
                          <img
                            src={img}
                            alt={prod.name || "Product"}
                            style={{
                              width: "50px",
                              height: "50px",
                              borderRadius: "8px",
                              objectFit: "cover",
                              border: "1px solid #27272a",
                            }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "/shopNest.jpg";
                            }}
                          />
                          <div style={{ flexGrow: 1 }}>
                            <p style={{ color: "#fff", fontSize: "0.95rem", fontWeight: "600", margin: "0 0 2px" }}>
                              {prod.name || "Product"}
                            </p>
                            <p style={{ color: "#a1a1aa", fontSize: "0.85rem", margin: 0 }}>
                              Qty: {item.qty} × ${(item.price || 0).toFixed(2)}
                            </p>
                          </div>
                          <span style={{ color: "#fff", fontWeight: "600" }}>
                            ${((item.price || 0) * item.qty).toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Destination */}
                  {order.address && (
                    <div
                      style={{
                        marginTop: "16px",
                        paddingTop: "12px",
                        borderTop: "1px dashed #27272a",
                        color: "#71717a",
                        fontSize: "0.85rem",
                      }}
                    >
                      Shipping to:{" "}
                      <span style={{ color: "#d4d4d8" }}>
                        {order.address.fullName}, {order.address.street}, {order.address.city} - {order.address.postalCode}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Account Details */}
      {activeTab === "account" && (
        <div
          style={{
            background: "#141416",
            border: "1px solid #27272a",
            borderRadius: "16px",
            padding: "32px",
            maxWidth: "600px",
          }}
        >
          <h2 style={{ fontSize: "1.3rem", color: "#fff", marginBottom: "24px" }}>
            Account Information
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block" }}>Full Name</span>
              <strong style={{ color: "#fff", fontSize: "1.05rem" }}>{user.name}</strong>
            </div>

            <div>
              <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block" }}>Email Address</span>
              <strong style={{ color: "#fff", fontSize: "1.05rem" }}>{user.email}</strong>
            </div>

            <div>
              <span style={{ color: "#71717a", fontSize: "0.85rem", display: "block" }}>Account Role</span>
              <span
                style={{
                  display: "inline-block",
                  background: user.role === "admin" ? "rgba(249, 115, 22, 0.15)" : "rgba(255,255,255,0.08)",
                  color: user.role === "admin" ? "#f97316" : "#fff",
                  padding: "4px 12px",
                  borderRadius: "20px",
                  fontSize: "0.85rem",
                  fontWeight: "600",
                  textTransform: "capitalize",
                  marginTop: "4px",
                }}
              >
                {user.role || "Customer"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
