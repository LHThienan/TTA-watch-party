// src/pages/PaymentPage.jsx
import React, { useContext } from "react";
import QRCode          from "react-qr-code";
import { useNavigate } from "react-router-dom";
import Swal            from "sweetalert2";
import { AuthContext } from "../contexts/AuthContext";
import "../style/css/payment.css";

export default function PaymentPage() {
  const { token, login } = useContext(AuthContext);
  const navigate         = useNavigate();

  // Giả lập URL thanh toán
  const paymentUrl = `https://pay.example.com/checkout?token=${encodeURIComponent(token)}`;

  const handleConfirm = async () => {
    try {
      const res = await fetch("/api/subscription/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Xác nhận thất bại");
      const { token: newToken } = await res.json();

      // Cập nhật JWT mới; AuthContext sẽ decode isPremium, userId, isAdmin...
      login(newToken);

      // Thông báo thành công
      await Swal.fire({
        icon: "success",
        title: "Thanh toán thành công!",
        text: "Bạn đã là thành viên Premium.",
        confirmButtonColor: "#e50914",
        background: "#1e1e1e",
        color: "#eee"
      });

      // Điều hướng vào Watch Party
      navigate("/watchparty", { replace: true });
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: err.message || "Không thể xác nhận thanh toán.",
        confirmButtonColor: "#e50914",
        background: "#1e1e1e",
        color: "#eee"
      });
    }
  };

  return (
    <div className="payment-wrapper">
      <div className="payment-card">
        <h2>Premium Subscription</h2>
        <p>Quét mã QR dưới đây để thanh toán và mở khóa tính năng Watch Party:</p>
        <div className="qr-code">
          <QRCode value={paymentUrl} size={180} />
        </div>
        <div className="payment-actions">
          <button className="btn-primary" onClick={handleConfirm}>
            Đã thanh toán
          </button>
        </div>
      </div>
    </div>
  );
}
