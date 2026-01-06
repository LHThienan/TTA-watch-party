// src/pages/PaymentSuccess.jsx
import React, { useEffect, useContext, useState } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export default function PaymentSuccess() {
  const { token, login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const confirmPayment = async () => {
    try {
      const res = await fetch("/api/subscription/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      const newToken = data.token;

      login(newToken);
      setLoading(false); // <- dùng setLoading để ESLint không báo lỗi
    } catch (err) {
      console.error("Lỗi xác nhận thanh toán", err);
      setLoading(false);
    }
  };

  confirmPayment();
}, [token, login]);

  // Redirect khi token được update
  useEffect(() => {
    if (token) {
      navigate("/watchparty", { replace: true });
    }
  }, [token, navigate]);

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      {loading && (
        <>
          <h2>Thanh toán thành công</h2>
          <p>Đang kích hoạt tài khoản Premium...</p>
        </>
      )}
    </div>
  );
}
