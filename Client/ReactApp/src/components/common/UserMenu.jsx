// src/components/user-menu/UserMenu.jsx
import React, { useState, useRef, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";
import defaultAvatar from "../../assets/default-avatar.png";
import "../../style/css/user-menu.css";

export default function UserMenu() {
  const { displayName, avatarUrl, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef();

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/auth", { replace: true });
  };

  return (
    <div className="user-menu" ref={ref} onClick={() => setOpen(o => !o)}>
      <img
        className="user-menu__avatar"
        src={avatarUrl || defaultAvatar}
        alt="avatar"
      />
      {open && (
        <div className="user-menu__dropdown">
          <div className="user-menu__header">
            <strong>{displayName || "Unknown User"}</strong>
          </div>
          <ul className="user-menu__list">
            <li>
              <Link to="/profile" className="user-menu__item">
                Thông tin tài khoản
              </Link>
            </li>
            <li>
              <button
                className="user-menu__item user-menu__logout"
                onClick={handleLogout}
              >
                Đăng xuất
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
