// src/contexts/AuthContext.js
import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken]         = useState(() => sessionStorage.getItem("token"));
  const [userId, setUserId]       = useState(null);
  const [displayName, setDisplayName] = useState("Unknown");
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [isAdmin, setIsAdmin]     = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    if (token) {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setUserId(payload.sub);
      setDisplayName(payload.displayName || "Unknown");
      setAvatarUrl(payload.avatarUrl || null);
      // role
      const roles = payload.roles || payload.role || [];
      setIsAdmin(Array.isArray(roles) ? roles.includes("Admin") : roles==="Admin");
      // premium
      setIsPremium(!!payload.premium);
    } else {
      setUserId(null);
      setDisplayName("Unknown");
      setAvatarUrl(null);
      setIsAdmin(false);
      setIsPremium(false);
    }
  }, [token]);

  const login = jwt => {
    sessionStorage.setItem("token", jwt);
    setToken(jwt);
  };
  const logout = () => {
    sessionStorage.removeItem("token");
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{
      token, userId, displayName, avatarUrl, isAdmin, isPremium,
      login, logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}
