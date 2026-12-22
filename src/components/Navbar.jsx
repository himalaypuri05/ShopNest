import React, { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useSelector } from "react-redux";
import "../styles/navbar.css";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const cartItems = useSelector((state) => state.cart?.cartItems || []);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalCartCount = cartItems.reduce(
    (acc, item) => acc + (item.qty || item.quantity || 1),
    0
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Brand */}
        <div className="navbar-brand">
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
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

          {user ? (
            <>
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
              <li>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  Login
                </Link>
              </li>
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
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;