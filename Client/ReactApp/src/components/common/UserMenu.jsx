import React, { useState, useRef, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";            // điều chỉnh path nếu cần
import defaultAvatar from "../../assets/default-avatar.png";         // chuẩn bị ảnh mặc định ở đây
import "../../style/css/user-menu.css";

export default function UserMenu() {
  const { token, logout } = useContext(AuthContext);
  const navigate          = useNavigate();
  const [open, setOpen]   = useState(false);
  const [name, setName]   = useState("");
  const ref               = useRef();

  // Parse JWT để lấy tên hiển thị
  useEffect(() => {
    if (!token) {
      setName("");
      return;
    }
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const friendly = payload.name
                      || payload.preferred_username
                      || payload.displayName
                      || payload.email
                      || "";
      setName(friendly);
    } catch {
      setName("");
    }
  }, [token]);

  // Đóng dropdown khi click ngoài
  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/auth", { replace: true });
  };

  return (
    <div
      className="user-menu"
      ref={ref}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <img
        className="user-menu__avatar"
        src={defaultAvatar}
        alt="avatar"
      />
      {open && (
        <div className="user-menu__dropdown">
          <div className="user-menu__header">
            <strong>{ name || "Unknown User" }</strong>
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
