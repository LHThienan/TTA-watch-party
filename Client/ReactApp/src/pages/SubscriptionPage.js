// src/pages/SubscriptionPage.js
import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import "../style/css/subscription.css";

export default function SubscriptionPage() {
  const { isPremium } = useContext(AuthContext);
  const navigate = useNavigate();

  // Nếu đã là Premium, redirect về Watch Party
  if (isPremium) {
    navigate("/watchparty", { replace: true });
    return null;
  }

  // Khi user chọn mua Premium
  const handleUpgrade = () => {
    // TODO: gọi API thanh toán, lưu token mới có premium=true
    // Ở đây tạm redirect thẳng
    navigate("/watchparty", { replace: true });
  };

  // Khi user hủy
  const handleCancel = () => {
    navigate("/", { replace: true });
  };

  return (
    <div className="subscription-container">
      <div className="subscription-box">
        <h2>Upgrade to Premium</h2>
        <p>
          Chỉ những thành viên Premium mới được sử dụng chức năng Watch Party.
        </p>
        <div className="subscription-actions">
          <button
            className="btn btn-primary"
            onClick={handleUpgrade}   /* <— sửa ở đây */
          >
            Mua Premium
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleCancel}    /* <— và ở đây */
          >
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
}
