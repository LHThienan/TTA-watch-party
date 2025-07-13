import React, { useContext } from 'react';
import QRCode            from 'react-qr-code';
import { AuthContext }   from '../../contexts/AuthContext';
import { useNavigate }   from 'react-router-dom';
import '../../style/css/payment-modal.css';

export default function PaymentModal({ onClose }) {
  const { token, login } = useContext(AuthContext);
  const navigate         = useNavigate();

  // Đây chỉ là ví dụ, thực tế bạn gọi API để lấy url thanh toán
  const paymentUrl = `https://pay.example.com/checkout?token=${encodeURIComponent(token)}`;

  const handleSuccess = async () => {
    // TODO: gọi API backend confirm thanh toán, nhận token mới có premium=true
    // giả lập: login lại với token cũ (hoặc token mới)
    login(token);
    onClose();
    navigate('/watchparty', { replace: true });
  };

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal-content">
        <button className="payment-modal-close" onClick={onClose}>×</button>
        <h2>Thanh toán Premium</h2>
        <p>Quét mã QR bên dưới để thanh toán và nâng cấp tài khoản</p>
        <div className="payment-modal-qr">
          <QRCode value={paymentUrl} size={180} />
        </div>
        <div className="payment-modal-actions">
          <button className="btn btn-primary" onClick={handleSuccess}>
            Đã thanh toán
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
}
