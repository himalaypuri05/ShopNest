import React, { useContext, useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useSelector } from "react-redux";
import { apiUrl } from "../utils/api";
import "../styles/navbar.css";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const cartItems = useSelector((state) => state.cart?.cartItems || []);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState({
    state: "checking", // "checking" | "online" | "degraded" | "offline"
    latencyMs: null,
    detail: "Checking backend connection...",
  });

  const checkBackendStatus = useCallback(async (signal) => {
    const start = performance.now();
    setBackendStatus((prev) => ({
      ...prev,
      state: "checking",
      detail: "Checking backend connection...",
    }));

    const fetchJsonWithTimeout = async (endpoint) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const onParentAbort = () => controller.abort();
      if (signal) {
        if (signal.aborted) {
          clearTimeout(timeoutId);
          throw new DOMException("Aborted", "AbortError");
        }
        signal.addEventListener("abort", onParentAbort, { once: true });
      }

      try {
        const res = await fetch(apiUrl(endpoint), {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });
        const contentType = res.headers.get("content-type") || "";
        const isJson = contentType.includes("application/json");
        const data = isJson ? await res.json().catch(() => null) : null;
        return { res, isJson, data };
      } finally {
        clearTimeout(timeoutId);
        if (signal) signal.removeEventListener("abort", onParentAbort);
      }
    };

    try {
      let { res, isJson, data } = await fetchJsonWithTimeout("/api/health");

      // Fallback for backend deployments without /api/health yet
      if (res.status === 404) {
        ({ res, isJson, data } = await fetchJsonWithTimeout("/api/payment/config"));
      }

      const latencyMs = Math.round(performance.now() - start);

      // Guard against SPA HTML rewrites returning 200 OK when VITE_API_URL is unset
      if (!isJson) {
        setBackendStatus({
          state: "offline",
          latencyMs: null,
          detail: "API returned non-JSON response (check VITE_API_URL) — click to retry",
        });
        return;
      }

      if (res.ok && data?.database !== "disconnected") {
        setBackendStatus({
          state: "online",
          latencyMs,
          detail: `Backend online (${latencyMs}ms) • DB connected — click to refresh`,
        });
      } else if (data?.server === "online" || res.status === 503) {
        setBackendStatus({
          state: "degraded",
          latencyMs,
          detail: `Server reachable (${latencyMs}ms), database disconnected — click to retry`,
        });
      } else {
        setBackendStatus({
          state: "offline",
          latencyMs: null,
          detail: `Backend error (${res.status}) — click to retry`,
        });
      }
    } catch (err) {
      if (err.name === "AbortError" && signal?.aborted) return;
      setBackendStatus({
        state: "offline",
        latencyMs: null,
        detail:
          err.name === "AbortError"
            ? "Backend waking up or timed out — click to retry"
            : "Backend offline or unreachable — click to retry",
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    checkBackendStatus(controller.signal);

    const intervalId = setInterval(() => {
      checkBackendStatus(controller.signal);
    }, 45000);

    const handleOnline = () => checkBackendStatus(controller.signal);
    window.addEventListener("online", handleOnline);

    return () => {
      controller.abort();
      clearInterval(intervalId);
      window.removeEventListener("online", handleOnline);
    };
  }, [checkBackendStatus]);

  const statusLabels = {
    checking: "Checking...",
    online: "API Live",
    degraded: "DB Issue",
    offline: "API Offline",
  };

  const totalCartCount = cartItems.reduce(
    (acc, item) => acc + (item.qty || item.quantity || 1),
    0
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;
  const isLoginPage = location.pathname === "/login";
  const isRegisterPage = location.pathname === "/register";

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Brand & Backend Connectivity Status */}
        <div className="navbar-brand">
          <Link to={user ? "/" : "/login"} style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <img
              src="/shopNest.jpg"
              alt="ShopNest"
              style={{
                height: "40px",
                width: "40px",
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid #f97316",
                boxShadow: "0 0 15px rgba(249, 115, 22, 0.4)",
              }}
            />
            <span style={{ color: "#fff", fontWeight: "800", fontSize: "1.5rem", letterSpacing: "-0.5px" }}>
              Shop<span style={{ color: "#f97316" }}>Nest</span>
            </span>
          </Link>

          <button
            type="button"
            className={`backend-status-pill ${backendStatus.state}`}
            onClick={() => checkBackendStatus()}
            title={backendStatus.detail}
            aria-label={backendStatus.detail}
          >
            <span className="status-dot" />
            <span className="status-text">{statusLabels[backendStatus.state]}</span>
            {backendStatus.state === "online" && backendStatus.latencyMs !== null && (
              <span className="status-latency">{backendStatus.latencyMs}ms</span>
            )}
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          className="navbar-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation"
          type="button"
        >
          <span className={`bar ${mobileMenuOpen ? "open" : ""}`}></span>
          <span className={`bar ${mobileMenuOpen ? "open" : ""}`}></span>
          <span className={`bar ${mobileMenuOpen ? "open" : ""}`}></span>
        </button>

        {/* Links */}
        <ul className={`navbar-links ${mobileMenuOpen ? "open" : ""}`}>
          {user ? (
            <>
              <li>
                <Link
                  to="/"
                  className={isActive("/") ? "active" : ""}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className={isActive("/shop") ? "active" : ""}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Shop
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className={isActive("/cart") ? "active" : ""}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  <span>Cart</span>
                  {totalCartCount > 0 && (
                    <span
                      style={{
                        background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
                        color: "#fff",
                        fontSize: "0.75rem",
                        fontWeight: "700",
                        padding: "2px 8px",
                        borderRadius: "12px",
                        minWidth: "18px",
                        textAlign: "center",
                        boxShadow: "0 2px 10px rgba(234, 88, 12, 0.5)",
                      }}
                    >
                      {totalCartCount}
                    </span>
                  )}
                </Link>
              </li>

              <li>
                <Link
                  to="/profile"
                  className={isActive("/profile") ? "active" : ""}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <span
                    style={{
                      width: "26px",
                      height: "26px",
                      borderRadius: "50%",
                      background: "#f97316",
                      color: "#fff",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.8rem",
                      fontWeight: "bold",
                    }}
                  >
                    {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </span>
                  <span>{user.name?.split(" ")[0]}</span>
                </Link>
              </li>

              {user.role === "admin" && (
                <li>
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      background: "rgba(249, 115, 22, 0.15)",
                      color: "#f97316",
                      border: "1px solid rgba(249, 115, 22, 0.4)",
                      padding: "4px 10px",
                      borderRadius: "6px",
                      fontSize: "0.8rem",
                      fontWeight: "700",
                    }}
                  >
                    Admin
                  </Link>
                </li>
              )}

              <li>
                <button onClick={handleLogout} className="btn-logout">
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              {!isLoginPage && (
                <li>
                  <Link
                    to="/login"
                    className={isRegisterPage ? "btn" : ""}
                    style={isRegisterPage ? { padding: "8px 18px", fontSize: "0.9rem" } : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                </li>
              )}
              {!isRegisterPage && (
                <li>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn"
                    style={{ padding: "8px 18px", fontSize: "0.9rem" }}
                  >
                    Sign Up
                  </Link>
                </li>
              )}
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
