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

  const authToken = token || user?.token || localStorage.getItem("token");

  useEffect(() => {
    if (!user || user.role !== "admin") {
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
        setMessage(`Order ${id.substring(0, 8)} updated to ${status}`);
        setTimeout(() => setMessage(""), 3000);
      } else {
        const err = await res.json();
        alert(err.message || "Failed to update order status");
      }
    } catch (e) {
      console.error(e);
      alert("Error updating status");
    }
  };

  return (
    <div style={containerStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <div style={{ marginBottom: "8px" }}>
            <Link to="/admin" style={{ color: "#f97316", fontSize: "0.9rem", textDecoration: "none" }}>
              ← Back to Admin Dashboard
            </Link>
          </div>
          <h2 style={{ color: "#fff", margin: 0, fontSize: "1.8rem", fontWeight: "700" }}>
            Customer Orders Directory
          </h2>
          <p style={{ color: "#a1a1aa", margin: "4px 0 0", fontSize: "0.9rem" }}>
            Total {orders.length} orders recorded in system
          </p>
        </div>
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
          Loading customer orders...
        </div>
      ) : orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", color: "#a1a1aa" }}>
          No customer orders found in the database.
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={tableStyle}>
            <thead>
              <tr style={rowStyle}>
                <th style={thStyle}>ORDER ID</th>
                <th style={thStyle}>CUSTOMER</th>
                <th style={thStyle}>ITEMS</th>
                <th style={thStyle}>TOTAL</th>
                <th style={thStyle}>PAYMENT METHOD</th>
                <th style={thStyle}>DATE</th>
                <th style={thStyle}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} style={rowStyle}>
                  <td style={tdStyle}>
                    <code style={{ background: "#27272a", padding: "3px 6px", borderRadius: "4px", color: "#e4e4e7" }}>
                      {order._id.substring(0, 8)}...
                    </code>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontWeight: "600", color: "#fff" }}>
                      {order.user?.name || "Customer"}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#71717a" }}>
                      {order.user?.email || "No email"}
                    </div>
                  </td>
                  <td style={tdStyle}>
                    {order.items?.length || 0} items
                  </td>
                  <td style={tdStyle}>
                    <strong style={{ color: "#f97316" }}>
                      ${(order.totalAmount || 0).toFixed(2)}
                    </strong>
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
                        ? "💵 Cash on Delivery"
                        : order.paymentMethod === "TestCard"
                        ? "⚡ Test Card"
                        : "💳 Razorpay"}
                    </span>
                    <div style={{ fontSize: "0.75rem", color: order.paymentStatus === "paid" ? "#10b981" : "#eab308", marginTop: "3px" }}>
                      ● {order.paymentStatus === "paid" ? "Paid" : "Payment Pending"}
                    </div>
                  </td>
                  <td style={tdStyle}>
                    {new Date(order.createdAt).toLocaleDateString()}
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
                      }}
                    >
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const containerStyle = {
  maxWidth: "1280px",
  margin: "40px auto",
  background: "#141416",
  padding: "32px",
  borderRadius: "16px",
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
