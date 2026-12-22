import React, { createContext, useState, useEffect } from "react";
import { apiUrl } from "../utils/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("userInfo");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const token = user?.token || localStorage.getItem("token");

  useEffect(() => {
    const savedToken = token || localStorage.getItem("token");
    if (!savedToken) return;

    fetch(apiUrl("/api/auth/me"), {
      headers: { Authorization: `Bearer ${savedToken}` },
    })
      .then((res) => {
        if (res.status === 401) {
          logout();
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (data && data._id) {
          setUser((prev) => {
            const updated = { ...prev, ...data, token: savedToken };
            localStorage.setItem("userInfo", JSON.stringify(updated));
            return updated;
          });
        }
      })
      .catch((err) => {
        // silent fail if server is waking up
        console.warn("Auth sync check failed:", err.message);
      });
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem("userInfo", JSON.stringify(userData));
    if (userData?.token) {
      localStorage.setItem("token", userData.token);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("userInfo");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};