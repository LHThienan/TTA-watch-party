// src/contexts/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext({
  token: null,
  userId: '',
  email: '',
  displayName: '',
  avatarUrl: '',
  isPremium: false,
  isAdmin: false,
  login: () => {},
  logout: () => {},
  updateProfile: () => {}
});

export function AuthProvider({ children }) {
  const [token, setToken]             = useState(sessionStorage.getItem('token'));
  const [userId, setUserId]           = useState('');
  const [email, setEmail]             = useState('');
  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl]     = useState('');
  const [isPremium, setIsPremium]     = useState(false);
  const [isAdmin, setIsAdmin]         = useState(false);

  const parseToken = raw => {
    try {
      const p = JSON.parse(atob(raw.split('.')[1]));
      // claimType cho name identifier
      const nameIdKey = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier';
      setUserId(p[nameIdKey] || '');
      
      setEmail(p.email || '');
      // chính là custom claim bạn thêm trên BE
      setDisplayName(p.displayName || '');
      setAvatarUrl(p.avatarUrl || '');
      setIsPremium(p.isPremium === 'true' || p.isPremium === true);

      // roles
      const roleKey = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';
      const roles = p[roleKey];
      if (Array.isArray(roles)) setIsAdmin(roles.includes('Admin'));
      else setIsAdmin(roles === 'Admin');
    } catch {
      setUserId(''); setEmail(''); setDisplayName(''); setAvatarUrl('');
      setIsPremium(false); setIsAdmin(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setUserId(''); setEmail(''); setDisplayName(''); setAvatarUrl('');
      setIsPremium(false); setIsAdmin(false);
      return;
    }

    // Parse nhanh từ token để có thông tin tạm thời
    parseToken(token);

    // Nhưng gọi server để sync chính xác
    fetch('/api/auth/profile', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => {
        setDisplayName(data.name || '');
        setAvatarUrl(data.avatarUrl || '');
        setEmail(data.email || '');
        // các trường khác nếu muốn
      })
      .catch(() => {
        // fallback parse lại nếu lỗi
        parseToken(token);
      });
  }, [token]);

  const login = newT => {
    sessionStorage.setItem('token', newT);
    setToken(newT);
    parseToken(newT);
  };

  const logout = () => {
    sessionStorage.removeItem('token');
    setToken(null);
  };

  const updateProfile = ({ displayName: dn, avatarUrl: au }) => {
    if (dn) setDisplayName(dn);
    if (au) setAvatarUrl(au);
  };

  return (
    <AuthContext.Provider value={{
      token, userId, email, displayName, avatarUrl,
      isPremium, isAdmin, login, logout, updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
}
