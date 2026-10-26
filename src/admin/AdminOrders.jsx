import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../utils/api";

const AdminOrders = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const authToken = token || user?.token || localStorage.getItem("token");

  useEffect(() => {
    if (!user) return;
    if (user.role !== "admin") {
      navigate("/");
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await fetch(apiUrl("/api/orders"), {
          headers: {
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
        });
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, authToken, navigate]);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(apiUrl(`/api/orders/${id}/status`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setOrders(orders.map((o) => (o._id === id ? { ...o, status } : o)));
        setMessage(`Order status updated to "${status}"`);
        setTimeout(() => setMessage(""), 3500);
      } else {
        const err = await res.json();
        alert(err.message || "Failed to update order status");
      }
    } catch (e) {
      console.error(e);
      alert("Error updating status");
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      statusFilter === "all" || (o.status || "processing").toLowerCase() === statusFilter;
    const matchesSearch =
      !searchTerm ||
      o._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.address?.city?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div style={containerStyle}>
      {/* Header and Back Link */}
      <div style={{ marginBottom: "20px" }}>
        <Link to="/admin" style={{ color: "#f97316", textDecoration: "none", fontSize: "0.95rem" }}>
          ← Back to Admin Dashboard
        </Link>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "28px",
          paddingBottom: "16px",
          borderBottom: "1px solid #27272a",
        }}
      >
        <div>
          <h1 style={{ color: "#fff", margin: "0 0 6px 0", fontSize: "2rem", fontWeight: "700" }}>
            Customer Orders Management
          </h1>
          <p style={{ color: "#a1a1aa", margin: 0, fontSize: "0.95rem" }}>
            Manage fulfillment, payment states, and shipping logistics
          </p>
        </div>

        {/* Search input */}
        <div>
          <input
            type="text"
            placeholder="Search customer, ID, or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              background: "#18181b",
              border: "1px solid #3f3f46",
              color: "#fff",
              outline: "none",
              fontSize: "0.9rem",
              minWidth: "260px",
            }}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "24px" }}>
        {["all", "processing", "shipped", "delivered", "cancelled"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              border: `1px solid ${statusFilter === st ? "#f97316" : "#27272a"}`,
              background: statusFilter === st ? "rgba(249, 115, 22, 0.15)" : "#141416",
              color: statusFilter === st ? "#f97316" : "#a1a1aa",
              cursor: "pointer",
              fontWeight: statusFilter === st ? "600" : "500",
              textTransform: "capitalize",
              fontSize: "0.85rem",
            }}
          >
            {st} ({st === "all" ? orders.length : orders.filter((o) => (o.status || "processing").toLowerCase() === st).length})
          </button>
        ))}
      </div>

      {message && (
        <div
          style={{
            background: "rgba(16, 185, 129, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.4)",
            color: "#34d399",
            padding: "12px 18px",
            borderRadius: "8px",
            marginBottom: "20px",
            fontWeight: "500",
          }}
        >
          ✓ {message}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "#f97316" }}>
          Loading orders...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            background: "#18181b",
            borderRadius: "12px",
            color: "#a1a1aa",
          }}
        >
          No orders found matching the filter criteria.
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={tableStyle}>
            <thead>
              <tr style={rowStyle}>
                <th style={thStyle}>ORDER ID</th>
                <th style={thStyle}>CUSTOMER</th>
                <th style={thStyle}>TOTAL</th>
                <th style={thStyle}>PAYMENT METHOD</th>
                <th style={thStyle}>STATUS</th>
                <th style={thStyle}>DATE</th>
                <th style={thStyle}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order._id;
                return (
                  <React.Fragment key={order._id}>
                    <tr style={rowStyle}>
                      <td style={tdStyle}>
                        <code
                          style={{
                            background: "#27272a",
                            padding: "4px 8px",
                            borderRadius: "6px",
                            color: "#f4f4f5",
                            fontSize: "0.85rem",
                          }}
                        >
                          {order._id.substring(0, 8)}...
                        </code>
                      </td>

                      <td style={tdStyle}>
                        <div style={{ fontWeight: "600", color: "#fff" }}>
                          {order.user?.name || order.address?.fullName || "Customer"}
                        </div>
                        <div style={{ fontSize: "0.8rem", color: "#71717a" }}>
                          {order.user?.email || "No email"}
                        </div>
                      </td>

                      <td style={tdStyle}>
                        <strong style={{ color: "#f97316", fontSize: "1.05rem" }}>
                          ₹{(order.totalAmount || 0).toFixed(2)}
                        </strong>
                        <div style={{ fontSize: "0.78rem", color: "#71717a" }}>
                          {order.items?.length || 0} items
                        </div>
                      </td>

                      <td style={tdStyle}>
                        <span
                          style={{
                            display: "inline-block",
                            background:
                              order.paymentMethod === "COD"
                                ? "rgba(249, 115, 22, 0.15)"
                                : order.paymentMethod === "TestCard"
                                ? "rgba(59, 130, 246, 0.15)"
                                : "rgba(16, 185, 129, 0.15)",
                            color:
                              order.paymentMethod === "COD"
                                ? "#f97316"
                                : order.paymentMethod === "TestCard"
                                ? "#60a5fa"
                                : "#34d399",
                            padding: "3px 10px",
                            borderRadius: "20px",
                            fontSize: "0.8rem",
                            fontWeight: "600",
                          }}
                        >
                          {order.paymentMethod === "COD"
                            ? "💵 COD"
                            : order.paymentMethod === "TestCard"
                            ? "⚡ Test Card"
                            : "💳 Razorpay"}
                        </span>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: order.paymentStatus === "paid" ? "#10b981" : "#eab308",
                            marginTop: "3px",
                          }}
                        >
                          ● {order.paymentStatus === "paid" ? "Paid" : "Pending Payment"}
                        </div>
                      </td>

                      <td style={tdStyle}>
                        <select
                          value={order.status || "processing"}
                          onChange={(e) => updateStatus(order._id, e.target.value)}
                          style={{
                            padding: "8px 12px",
                            borderRadius: "6px",
                            background: "#09090b",
                            border: "1px solid #3f3f46",
                            color: "#fff",
                            outline: "none",
                            cursor: "pointer",
                            fontWeight: "500",
                            fontSize: "0.88rem",
                          }}
                        >
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>

                      <td style={tdStyle}>
                        <span style={{ color: "#a1a1aa", fontSize: "0.85rem" }}>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </td>

                      <td style={tdStyle}>
                        <button
                          type="button"
                          onClick={() => setExpandedOrderId(isExpanded ? null : order._id)}
                          style={{
                            background: isExpanded ? "#f97316" : "#27272a",
                            color: "#fff",
                            border: "none",
                            padding: "6px 14px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "0.85rem",
                            fontWeight: "600",
                          }}
                        >
                          {isExpanded ? "Hide ▲" : "Details ▼"}
                        </button>
                      </td>
                    </tr>

                    {/* Expandable Order Details Drawer */}
                    {isExpanded && (
                      <tr style={{ background: "rgba(255, 255, 255, 0.02)" }}>
                        <td colSpan="7" style={{ padding: "20px 24px" }}>
                          <div
                            style={{
                              background: "#09090b",
                              border: "1px solid #27272a",
                              borderRadius: "12px",
                              padding: "20px",
                              display: "grid",
                              gridTemplateColumns: "1.2fr 1fr",
                              gap: "24px",
                            }}
                          >
                            {/* Left: Ordered Items */}
                            <div>
                              <h4 style={{ color: "#fff", margin: "0 0 12px 0", fontSize: "0.95rem" }}>
                                Ordered Products ({order.items?.length || 0})
                              </h4>
                              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                {order.items?.map((it, idx) => {
                                  const prod = it.productId || {};
                                  const img = Array.isArray(prod.imageUrl)
                                    ? prod.imageUrl[0]
                                    : prod.imageUrl || "/shopNest.jpg";
                                  return (
                                    <div
                                      key={idx}
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "12px",
                                        padding: "8px",
                                        background: "#141416",
                                        borderRadius: "8px",
                                      }}
                                    >
                                      <img
                                        src={img}
                                        alt={prod.name || "Product"}
                                        style={{
                                          width: "42px",
                                          height: "42px",
                                          borderRadius: "6px",
                                          objectFit: "cover",
                                        }}
                                        onError={(e) => {
                                          e.target.onerror = null;
                                          e.target.src = "/shopNest.jpg";
                                        }}
                                      />
                                      <div style={{ flexGrow: 1 }}>
                                        <p style={{ color: "#fff", fontSize: "0.9rem", margin: "0 0 2px" }}>
                                          {prod.name || "Product Item"}
                                        </p>
                                        <p style={{ color: "#71717a", fontSize: "0.8rem", margin: 0 }}>
                                          Qty: {it.qty} × ₹{(it.price || 0).toFixed(2)}
                                        </p>
                                      </div>
                                      <span style={{ color: "#f97316", fontWeight: "600", fontSize: "0.9rem" }}>
                                        ₹{((it.price || 0) * it.qty).toFixed(2)}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Right: Shipping Address & Payment Metadata */}
                            <div>
                              <h4 style={{ color: "#fff", margin: "0 0 12px 0", fontSize: "0.95rem" }}>
                                Delivery & Payment Information
                              </h4>
                              {order.address ? (
                                <div style={{ color: "#a1a1aa", fontSize: "0.88rem", lineHeight: "1.6" }}>
                                  <strong style={{ color: "#fff" }}>{order.address.fullName}</strong>
                                  <div>{order.address.street}</div>
                                  <div>
                                    {order.address.city}, {order.address.postalCode}
                                  </div>
                                  <div>{order.address.country}</div>
                                </div>
                              ) : (
                                <p style={{ color: "#71717a" }}>No address provided</p>
                              )}

                              <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #27272a", fontSize: "0.82rem", color: "#71717a" }}>
                                <div>Payment Reference: <code style={{ color: "#e4e4e7" }}>{order.paymentId || order.razorpayOrderId || "COD - No Gateway ID"}</code></div>
                                <div>Order Database ID: <code style={{ color: "#e4e4e7" }}>{order._id}</code></div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const containerStyle = {
  maxWidth: "1320px",
  margin: "40px auto",
  background: "#141416",
  padding: "36px",
  borderRadius: "18px",
  border: "1px solid rgba(255,255,255,0.06)",
  boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
  color: "#fafafa",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: "12px",
};

const rowStyle = {
  borderBottom: "1px solid rgba(255,255,255,0.06)",
};

const thStyle = {
  padding: "16px",
  textAlign: "left",
  color: "#a1a1aa",
  fontSize: "0.85rem",
  fontWeight: "600",
  letterSpacing: "0.5px",
};

const tdStyle = {
  padding: "16px",
  textAlign: "left",
  fontSize: "0.92rem",
};

export default AdminOrders;
