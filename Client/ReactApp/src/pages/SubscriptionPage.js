// src/pages/SubscriptionPage.jsx
import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import "../style/css/watchparty-subscription.css";

export default function SubscriptionPage() {
  const { token, isPremium } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (isPremium) {
      navigate("/watchparty", { replace: true });
    }
  }, [isPremium, navigate]);

  const handleUpgrade = async () => {
    try {
      const res = await fetch("/api/billing/create-checkout-session", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      const { url } = await res.json();
      window.location.href = url;
    } catch (err) {
      console.error("Failed to start checkout", err);
    }
  };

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
