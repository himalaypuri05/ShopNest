import React, { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { AuthContext } from "../context/AuthContext";
import { clearCart } from "../redux/cartSlice";
import { apiUrl } from "../utils/api";

const Checkout = () => {
  const { user, token } = useContext(AuthContext);
  const cartItems = useSelector((state) => state.cart?.cartItems || []);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Address state with local storage cache
  const [address, setAddress] = useState(() => {
    try {
      const saved = localStorage.getItem("shippingAddress");
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      fullName: user?.name || "",
      street: "",
      city: "",
      postalCode: "",
      country: "India",
    };
  });

  const [paymentMethod, setPaymentMethod] = useState("COD"); // "COD" | "TestCard" | "Razorpay"
  const [paymentConfig, setPaymentConfig] = useState({
    razorpayConfigured: false,
    key: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showRazorpayFallbackModal, setShowRazorpayFallbackModal] = useState(false);

  // Fetch payment config on mount
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch(apiUrl("/api/payment/config"));
        if (res.ok) {
          const data = await res.json();
          setPaymentConfig(data);
        }
      } catch (err) {
        console.error("Could not load payment configuration:", err);
      }
    };
    fetchConfig();
  }, []);

  const totalPrice = cartItems.reduce(
    (acc, item) => acc + (item.price || 0) * (item.qty || item.quantity || 1),
    0
  );

  const handleInputChange = (e) => {
    const updated = { ...address, [e.target.name]: e.target.value };
    setAddress(updated);
    try {
      localStorage.setItem("shippingAddress", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleCheckout = async (e) => {
    if (e) e.preventDefault();

    if (!user) {
      setError("Please log in to your account before placing an order.");
      setTimeout(() => navigate("/login"), 1500);
      return;
    }

    if (
      !address.fullName.trim() ||
      !address.street.trim() ||
      !address.city.trim() ||
      !address.postalCode.trim() ||
      !address.country.trim()
    ) {
      setError("Please complete all shipping address fields.");
      return;
    }

    setLoading(true);
    setError("");

    // Build payload
    const payload = {
      items: cartItems.map((item) => ({
        productId: item._id || item.productID,
        qty: item.qty || item.quantity || 1,
        price: item.price,
      })),
      address,
      paymentMethod,
    };

    const authToken = token || localStorage.getItem("token");

    try {
      const res = await fetch(apiUrl("/api/payment/order"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setLoading(false);
        setError(data.message || "Failed to create order. Please try again.");
        return;
      }

      // Check if Razorpay was requested but is not configured on the backend
      if (paymentMethod === "Razorpay" && data.razorpayAvailable === false) {
        setLoading(false);
        setShowRazorpayFallbackModal(true);
        return;
      }

      // Direct success for COD or TestCard
      if (paymentMethod === "COD" || paymentMethod === "TestCard") {
        dispatch(clearCart());
        setLoading(false);
        navigate("/order-success", {
          state: {
            orderId: data.orderId,
            order: data.order,
            paymentMethod,
            totalAmount: totalPrice,
          },
        });
        return;
      }

      // Live Razorpay Flow (if keys configured)
      if (paymentMethod === "Razorpay" && data.razorpayOrderId) {
        if (!window.Razorpay) {
          // If script not loaded, fallback seamlessly
          setShowRazorpayFallbackModal(true);
          setLoading(false);
          return;
        }

        const options = {
          key: data.key,
          amount: data.amount,
          currency: data.currency || "INR",
          order_id: data.razorpayOrderId,
          name: "ShopNest",
          description: "Order Payment",
          image: "/shopNest.jpg",
          handler: async (response) => {
            try {
              const verifyRes = await fetch(apiUrl("/api/payment/verify"), {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
                },
                body: JSON.stringify(response),
              });

              const verifyData = await verifyRes.json();
              if (verifyRes.ok) {
                dispatch(clearCart());
                navigate("/order-success", {
                  state: {
                    orderId: verifyData.orderId,
                    order: verifyData.order,
                    paymentMethod: "Razorpay",
                    totalAmount: totalPrice,
                  },
                });
              } else {
                setError(verifyData.message || "Payment verification failed.");
              }
            } catch (vErr) {
              console.error(vErr);
              setError("Payment verification error.");
            }
          },
          prefill: {
            name: address.fullName,
            email: user?.email || "",
          },
          theme: {
            color: "#f97316",
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", (failRes) => {
          setError(`Payment failed: ${failRes.error?.description || "Unknown error"}`);
        });
        rzp.open();
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      setError("Unable to connect to the order server. Please check your connection.");
    }
  };

  const handleFallbackSelection = (selectedMethod) => {
    setShowRazorpayFallbackModal(false);
    setPaymentMethod(selectedMethod);
    // Automatically trigger checkout with selected fallback
    setTimeout(() => {
      // Update payload payment method directly
      const authToken = token || localStorage.getItem("token");
      fetch(apiUrl("/api/payment/order"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            productId: item._id || item.productID,
            qty: item.qty || item.quantity || 1,
            price: item.price,
          })),
          address,
          paymentMethod: selectedMethod,
        }),
      })
        .then((r) => r.json())
        .then((resData) => {
          if (resData.success) {
            dispatch(clearCart());
            navigate("/order-success", {
              state: {
                orderId: resData.orderId,
                order: resData.order,
                paymentMethod: selectedMethod,
                totalAmount: totalPrice,
              },
            });
          } else {
            setError(resData.message || "Order placement failed.");
          }
        })
        .catch(() => setError("Error executing fallback order."));
    }, 200);
  };

  if (cartItems.length === 0) {
    return (
      <div
        style={{
          maxWidth: "600px",
          margin: "80px auto",
          padding: "50px 30px",
          textAlign: "center",
          background: "#141416",
          borderRadius: "16px",
          border: "1px solid #27272a",
          boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{
            width: "70px",
            height: "70px",
            margin: "0 auto 20px",
            background: "rgba(249, 115, 22, 0.1)",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          🛒
        </div>
        <h2 style={{ color: "#fff", marginBottom: "12px", fontSize: "1.8rem" }}>
          Your Cart is Empty
        </h2>
        <p style={{ color: "#a1a1aa", marginBottom: "28px" }}>
          You have no items in your cart to checkout. Browse our collection to discover great items!
        </p>
        <Link to="/shop" className="btn" style={{ textDecoration: "none" }}>
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "40px auto", padding: "0 20px" }}>
      {/* Breadcrumb Navigation */}
      <div style={{ marginBottom: "24px", color: "#a1a1aa", fontSize: "0.95rem" }}>
        <Link to="/cart" style={{ color: "#f97316" }}>
          ← Back to Cart
        </Link>
        <span style={{ margin: "0 10px" }}>/</span>
        <span style={{ color: "#fff" }}>Secure Checkout</span>
      </div>

      <h1 style={{ fontSize: "2.4rem", marginBottom: "30px", color: "#fff", fontWeight: "700" }}>
        Checkout & Payment
      </h1>

      {error && (
        <div
          style={{
            padding: "16px 20px",
            background: "rgba(239, 68, 68, 0.12)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            borderRadius: "12px",
            color: "#f87171",
            marginBottom: "28px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Razorpay Not Configured Fallback Modal */}
      {showRazorpayFallbackModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0, 0, 0, 0.75)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px",
          }}
        >
          <div
            style={{
              background: "#18181b",
              border: "1px solid #3f3f46",
              borderRadius: "16px",
              padding: "32px",
              maxWidth: "520px",
              width: "100%",
              boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                background: "rgba(249, 115, 22, 0.15)",
                color: "#f97316",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.8rem",
                margin: "0 auto 20px",
              }}
            >
              ℹ️
            </div>
            <h3
              style={{
                color: "#fff",
                fontSize: "1.4rem",
                textAlign: "center",
                marginBottom: "12px",
                fontWeight: "700",
              }}
            >
              Razorpay Not Configured
            </h3>
            <p
              style={{
                color: "#a1a1aa",
                fontSize: "0.95rem",
                lineHeight: "1.6",
                textAlign: "center",
                marginBottom: "28px",
              }}
            >
              Razorpay credentials are not configured on the backend. Would you like to use{" "}
              <strong style={{ color: "#fff" }}>Cash on Delivery</strong> or{" "}
              <strong style={{ color: "#fff" }}>Test / Instant Simulation mode</strong> to complete
              this order?
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <button
                type="button"
                onClick={() => handleFallbackSelection("COD")}
                className="btn"
                style={{
                  width: "100%",
                  padding: "14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  cursor: "pointer",
                }}
              >
                <span>💵</span> Complete with Cash on Delivery (COD)
              </button>

              <button
                type="button"
                onClick={() => handleFallbackSelection("TestCard")}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: "#27272a",
                  color: "#fff",
                  border: "1px solid #3f3f46",
                  borderRadius: "8px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  cursor: "pointer",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#3f3f46")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#27272a")}
              >
                <span>⚡</span> Complete with Instant Test Mode (Paid)
              </button>

              <button
                type="button"
                onClick={() => setShowRazorpayFallbackModal(false)}
                style={{
                  background: "transparent",
                  color: "#71717a",
                  border: "none",
                  padding: "10px",
                  cursor: "pointer",
                  fontSize: "0.9rem",
                  marginTop: "6px",
                }}
              >
                Cancel and return to checkout
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "36px" }}>
        {/* Left Column: Shipping & Payment Details */}
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          {/* 1. Shipping Address */}
          <div
            style={{
              background: "#141416",
              padding: "32px",
              borderRadius: "16px",
              border: "1px solid rgba(255, 255, 255, 0.06)",
              boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "24px",
                paddingBottom: "16px",
                borderBottom: "1px solid #27272a",
              }}
            >
              <span
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "#f97316",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  fontSize: "0.95rem",
                }}
              >
                1
              </span>
              <h2 style={{ fontSize: "1.3rem", color: "#fff", margin: 0 }}>Shipping Address</h2>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div>
                <label style={{ display: "block", color: "#d4d4d8", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500" }}>
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={address.fullName}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. Alex Johnson"
                  style={{
                    width: "100%",
                    padding: "13px 16px",
                    borderRadius: "8px",
                    background: "#09090b",
                    border: "1px solid #27272a",
                    color: "#fff",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#d4d4d8", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500" }}>
                  Street Address
                </label>
                <input
                  type="text"
                  name="street"
                  value={address.street}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. 742 Evergreen Terrace, Suite 10"
                  style={{
                    width: "100%",
                    padding: "13px 16px",
                    borderRadius: "8px",
                    background: "#09090b",
                    border: "1px solid #27272a",
                    color: "#fff",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", color: "#d4d4d8", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500" }}>
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={address.city}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. Mumbai"
                    style={{
                      width: "100%",
                      padding: "13px 16px",
                      borderRadius: "8px",
                      background: "#09090b",
                      border: "1px solid #27272a",
                      color: "#fff",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", color: "#d4d4d8", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500" }}>
                    Postal Code / PIN
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    value={address.postalCode}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. 400001"
                    style={{
                      width: "100%",
                      padding: "13px 16px",
                      borderRadius: "8px",
                      background: "#09090b",
                      border: "1px solid #27272a",
                      color: "#fff",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", color: "#d4d4d8", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500" }}>
                  Country
                </label>
                <input
                  type="text"
                  name="country"
                  value={address.country}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. India"
                  style={{
                    width: "100%",
                    padding: "13px 16px",
                    borderRadius: "8px",
                    background: "#09090b",
                    border: "1px solid #27272a",
                    color: "#fff",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>
          </div>

          {/* 2. Payment Method Selector */}
          <div
            style={{
              background: "#141416",
              padding: "32px",
              borderRadius: "16px",
              border: "1px solid rgba(255, 255, 255, 0.06)",
              boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "24px",
                paddingBottom: "16px",
                borderBottom: "1px solid #27272a",
              }}
            >
              <span
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "#f97316",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  fontSize: "0.95rem",
                }}
              >
                2
              </span>
              <div>
                <h2 style={{ fontSize: "1.3rem", color: "#fff", margin: 0 }}>Payment Method</h2>
                <p style={{ color: "#a1a1aa", fontSize: "0.85rem", margin: "4px 0 0" }}>
                  Select your preferred payment option below
                </p>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Option 1: Cash on Delivery */}
              <div
                onClick={() => setPaymentMethod("COD")}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "16px",
                  padding: "18px 20px",
                  background: paymentMethod === "COD" ? "rgba(249, 115, 22, 0.12)" : "#18181b",
                  border: `2px solid ${paymentMethod === "COD" ? "#f97316" : "#27272a"}`,
                  borderRadius: "12px",
                  cursor: "pointer",
                  transition: "all 0.25s ease",
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                  style={{ marginTop: "4px", accentColor: "#f97316", cursor: "pointer" }}
                />
                <div style={{ flexGrow: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                    <span style={{ fontSize: "1.3rem" }}>💵</span>
                    <strong style={{ color: "#fff", fontSize: "1.05rem" }}>Cash on Delivery (COD)</strong>
                    <span
                      style={{
                        background: "rgba(16, 185, 129, 0.15)",
                        color: "#10b981",
                        fontSize: "0.75rem",
                        padding: "3px 8px",
                        borderRadius: "20px",
                        fontWeight: "600",
                      }}
                    >
                      RECOMMENDED
                    </span>
                  </div>
                  <p style={{ color: "#a1a1aa", fontSize: "0.88rem", margin: 0 }}>
                    Pay in cash directly to the courier when your order arrives. No advance payment required.
                  </p>
                </div>
              </div>

              {/* Option 2: Instant Test Mode */}
              <div
                onClick={() => setPaymentMethod("TestCard")}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "16px",
                  padding: "18px 20px",
                  background: paymentMethod === "TestCard" ? "rgba(249, 115, 22, 0.12)" : "#18181b",
                  border: `2px solid ${paymentMethod === "TestCard" ? "#f97316" : "#27272a"}`,
                  borderRadius: "12px",
                  cursor: "pointer",
                  transition: "all 0.25s ease",
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="TestCard"
                  checked={paymentMethod === "TestCard"}
                  onChange={() => setPaymentMethod("TestCard")}
                  style={{ marginTop: "4px", accentColor: "#f97316", cursor: "pointer" }}
                />
                <div style={{ flexGrow: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                    <span style={{ fontSize: "1.3rem" }}>⚡</span>
                    <strong style={{ color: "#fff", fontSize: "1.05rem" }}>Instant Test Card (Simulation)</strong>
                    <span
                      style={{
                        background: "rgba(59, 130, 246, 0.15)",
                        color: "#60a5fa",
                        fontSize: "0.75rem",
                        padding: "3px 8px",
                        borderRadius: "20px",
                        fontWeight: "600",
                      }}
                    >
                      INSTANT CONFIRMATION
                    </span>
                  </div>
                  <p style={{ color: "#a1a1aa", fontSize: "0.88rem", margin: 0 }}>
                    Simulates a successful credit/debit card charge instantly. Ideal for demo and testing without keys.
                  </p>
                </div>
              </div>

              {/* Option 3: Razorpay Gateway */}
              <div
                onClick={() => setPaymentMethod("Razorpay")}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "16px",
                  padding: "18px 20px",
                  background: paymentMethod === "Razorpay" ? "rgba(249, 115, 22, 0.12)" : "#18181b",
                  border: `2px solid ${paymentMethod === "Razorpay" ? "#f97316" : "#27272a"}`,
                  borderRadius: "12px",
                  cursor: "pointer",
                  transition: "all 0.25s ease",
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Razorpay"
                  checked={paymentMethod === "Razorpay"}
                  onChange={() => setPaymentMethod("Razorpay")}
                  style={{ marginTop: "4px", accentColor: "#f97316", cursor: "pointer" }}
                />
                <div style={{ flexGrow: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                    <span style={{ fontSize: "1.3rem" }}>💳</span>
                    <strong style={{ color: "#fff", fontSize: "1.05rem" }}>Razorpay Gateway (UPI / Cards / Netbanking)</strong>
                    {paymentConfig.razorpayConfigured ? (
                      <span
                        style={{
                          background: "rgba(16, 185, 129, 0.15)",
                          color: "#10b981",
                          fontSize: "0.75rem",
                          padding: "3px 8px",
                          borderRadius: "20px",
                          fontWeight: "600",
                        }}
                      >
                        ACTIVE
                      </span>
                    ) : (
                      <span
                        style={{
                          background: "rgba(234, 179, 8, 0.15)",
                          color: "#facc15",
                          fontSize: "0.75rem",
                          padding: "3px 8px",
                          borderRadius: "20px",
                          fontWeight: "600",
                        }}
                      >
                        TEST / FALLBACK MODE
                      </span>
                    )}
                  </div>
                  <p style={{ color: "#a1a1aa", fontSize: "0.88rem", margin: 0 }}>
                    {paymentConfig.razorpayConfigured
                      ? "Pay securely with Razorpay checkout."
                      : "Razorpay keys not yet set in backend .env. If selected, fallback to Test/COD mode will be offered automatically."}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={loading}
              className="btn"
              style={{
                width: "100%",
                marginTop: "30px",
                padding: "16px",
                fontSize: "1.15rem",
                fontWeight: "700",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: "0 6px 20px rgba(249, 115, 22, 0.4)",
              }}
            >
              {loading
                ? "Processing Your Order..."
                : paymentMethod === "COD"
                ? `Place Cash on Delivery Order ($${totalPrice.toFixed(2)})`
                : paymentMethod === "TestCard"
                ? `Complete Instant Test Order ($${totalPrice.toFixed(2)})`
                : `Proceed to Razorpay ($${totalPrice.toFixed(2)})`}
            </button>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div>
          <div
            style={{
              background: "#141416",
              padding: "32px",
              borderRadius: "16px",
              border: "1px solid rgba(255, 255, 255, 0.06)",
              boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
              position: "sticky",
              top: "90px",
            }}
          >
            <h2
              style={{
                fontSize: "1.3rem",
                color: "#fff",
                margin: "0 0 20px 0",
                paddingBottom: "14px",
                borderBottom: "1px solid #27272a",
              }}
            >
              Order Summary ({cartItems.length} {cartItems.length === 1 ? "item" : "items"})
            </h2>

            {/* Cart Items List */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                maxHeight: "300px",
                overflowY: "auto",
                paddingRight: "6px",
                marginBottom: "20px",
              }}
            >
              {cartItems.map((item) => {
                const img = Array.isArray(item.imageUrl)
                  ? item.imageUrl[0]
                  : item.imageUrl || "/shopNest.jpg";
                const qty = item.qty || item.quantity || 1;
                return (
                  <div
                    key={item._id || item.productID}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "14px",
                      padding: "8px 0",
                    }}
                  >
                    <img
                      src={img}
                      alt={item.name}
                      style={{
                        width: "56px",
                        height: "56px",
                        objectFit: "cover",
                        borderRadius: "8px",
                        border: "1px solid #27272a",
                      }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/shopNest.jpg";
                      }}
                    />
                    <div style={{ flexGrow: 1, minWidth: 0 }}>
                      <p
                        style={{
                          color: "#fff",
                          fontSize: "0.95rem",
                          fontWeight: "600",
                          margin: "0 0 4px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.name}
                      </p>
                      <p style={{ color: "#a1a1aa", fontSize: "0.85rem", margin: 0 }}>
                        {qty} × ${(item.price || 0).toFixed(2)}
                      </p>
                    </div>
                    <span style={{ color: "#f97316", fontWeight: "700", fontSize: "1rem" }}>
                      ${((item.price || 0) * qty).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <hr style={{ borderColor: "#27272a", margin: "16px 0" }} />

            {/* Calculations */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", color: "#a1a1aa" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Subtotal:</span>
                <span style={{ color: "#fff" }}>${totalPrice.toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Estimated Shipping:</span>
                <span style={{ color: "#10b981", fontWeight: "600" }}>FREE</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Estimated Taxes:</span>
                <span style={{ color: "#fff" }}>$0.00</span>
              </div>
            </div>

            <hr style={{ borderColor: "#27272a", margin: "20px 0" }} />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "1.3rem",
                fontWeight: "bold",
                color: "#fff",
              }}
            >
              <span>Total Due:</span>
              <span style={{ color: "#f97316", fontSize: "1.5rem" }}>
                ${totalPrice.toFixed(2)}
              </span>
            </div>

            {/* Trust Badges */}
            <div
              style={{
                marginTop: "24px",
                padding: "16px",
                background: "rgba(255, 255, 255, 0.02)",
                border: "1px solid #27272a",
                borderRadius: "10px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                fontSize: "0.82rem",
                color: "#a1a1aa",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span>🔒</span> 256-bit Secure Encrypted Checkout
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span>⚡</span> Instant Order Processing & Tracking
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span>🛡️</span> 30-Day Money Back Guarantee
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;