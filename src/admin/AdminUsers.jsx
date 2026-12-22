import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../utils/api";

const AdminUsers = () => {
  const { user, token } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const authToken = token || user?.token || localStorage.getItem("token");

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/");
      return;
    }

    const fetchUsers = async () => {
      try {
        const res = await fetch(apiUrl("/api/auth/users"), {
          headers: {
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
        });
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [user, authToken, navigate]);

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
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

      {/* Header */}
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
            Users Directory ({users.length})
          </h2>
          <p style={{ color: "#a1a1aa", margin: 0, fontSize: "0.95rem" }}>
            Overview of all customer and administrator accounts
          </p>
        </div>

        <input
          type="text"
          placeholder="Search user by name or email..."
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
            minWidth: "260px",
          }}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", margin: "60px 0", color: "#f97316" }}>
          Loading users...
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
                  <th style={thStyle}>USER</th>
                  <th style={thStyle}>EMAIL ADDRESS</th>
                  <th style={thStyle}>ROLE</th>
                  <th style={thStyle}>REGISTRATION DATE</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ padding: "40px", textAlign: "center", color: "#71717a" }}>
                      No users match your search query.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u._id} style={{ borderBottom: "1px solid #27272a" }}>
                      <td style={tdStyle}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span
                            style={{
                              width: "36px",
                              height: "36px",
                              borderRadius: "50%",
                              background: u.role === "admin" ? "#f97316" : "#27272a",
                              color: "#fff",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: "700",
                              fontSize: "0.95rem",
                            }}
                          >
                            {u.name ? u.name.charAt(0).toUpperCase() : "U"}
                          </span>
                          <div>
                            <div style={{ color: "#fff", fontWeight: "600", fontSize: "0.95rem" }}>
                              {u.name}
                            </div>
                            <div style={{ color: "#71717a", fontSize: "0.78rem" }}>
                              ID: {u._id?.substring(0, 10)}...
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ ...tdStyle, color: "#d4d4d8" }}>{u.email}</td>

                      <td style={tdStyle}>
                        <span
                          style={{
                            background: u.role === "admin" ? "rgba(249, 115, 22, 0.15)" : "rgba(16, 185, 129, 0.15)",
                            color: u.role === "admin" ? "#f97316" : "#10b981",
                            border: `1px solid ${u.role === "admin" ? "rgba(249, 115, 22, 0.4)" : "rgba(16, 185, 129, 0.4)"}`,
                            padding: "4px 10px",
                            borderRadius: "20px",
                            fontSize: "0.8rem",
                            fontWeight: "700",
                          }}
                        >
                          {u.role === "admin" ? "👑 ADMIN" : "👤 CUSTOMER"}
                        </span>
                      </td>

                      <td style={{ ...tdStyle, color: "#a1a1aa", fontSize: "0.88rem" }}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "N/A"}
                      </td>
                    </tr>
                  ))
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

export default AdminUsers;
