// src/pages/SubscriptionPage.jsx
import React, { useContext, useEffect } from "react";
import { useNavigate }            from "react-router-dom";
import { AuthContext }            from "../contexts/AuthContext";
import "../style/css/watchparty-subscription.css";

export default function SubscriptionPage() {
  const { isPremium } = useContext(AuthContext);
  const navigate      = useNavigate();

  // Nếu đã Premium → chuyển thẳng đến WatchParty
  useEffect(() => {
    if (isPremium) {
      navigate("/watchparty", { replace: true });
    }
  }, [isPremium, navigate]);

  // Nhấn Mua → chuyển qua trang Payment
  const handleUpgrade = () => {
    navigate("/payment");
  };

  // Nhấn Hủy → về Home
  const handleCancel = () => {
    navigate("/", { replace: true });
  };

  return (
    <div className="subscription-container">
      <div className="subscription-box">
        <h2>Upgrade to Premium</h2>
        <p>Chỉ thành viên Premium mới có thể sử dụng Watch Party.</p>
        <div className="subscription-actions">
          <button className="btn btn-primary" onClick={handleUpgrade}>
            Mua Premium
          </button>
          <button className="btn btn-secondary" onClick={handleCancel}>
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
}
