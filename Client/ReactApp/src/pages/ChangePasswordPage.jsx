// src/pages/ChangePasswordPage.jsx
import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import '../style/css/change-password.css';
import eyeIcon from '../assets/eye.svg';
import eyeOffIcon from '../assets/eye-off.svg';

export default function ChangePasswordPage() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [current, setCurrent] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Toggle visibility states
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (newPwd !== confirm) {
      setError('Mật khẩu mới và xác nhận không khớp.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: current,
          newPassword: newPwd,
          confirmPassword: confirm
        })
      });
      if (res.status === 204) {
        alert('Đổi mật khẩu thành công! Vui lòng đăng nhập lại.');
        logout();
        navigate('/auth', { replace: true });
      } else {
        const data = await res.json();
        setError(data.error || data[0]?.Description || 'Lỗi khi đổi mật khẩu.');
      }
    } catch (err) {
      console.error(err);
      setError('Không thể kết nối đến server.');
    } finally {
      setLoading(false);
    }
  };

  const renderToggle = (visible, toggleFn) => (
    <button
      type="button"
      className="toggle-btn"
      onClick={() => toggleFn(v => !v)}
    >
      <img src={visible ? eyeOffIcon : eyeIcon} alt={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} />
    </button>
  );

  return (
    <div className="change-password-wrapper">
      <div className="change-password-card">
        <h2 className="profile-title">Đổi mật khẩu</h2>
        <form onSubmit={handleSubmit}>
          {error && <p className="error-message">{error}</p>}

          <div className="form-group input-with-toggle">
            <label htmlFor="current">Mật khẩu hiện tại</label>
            <input
              id="current"
              type={showCurrent ? 'text' : 'password'}
              value={current}
              onChange={e => setCurrent(e.target.value)}
              required
            />
            {renderToggle(showCurrent, setShowCurrent)}
          </div>

          <div className="form-group input-with-toggle">
            <label htmlFor="newPwd">Mật khẩu mới</label>
            <input
              id="newPwd"
              type={showNew ? 'text' : 'password'}
              value={newPwd}
              onChange={e => setNewPwd(e.target.value)}
              required
            />
            {renderToggle(showNew, setShowNew)}
          </div>

          <div className="form-group input-with-toggle">
            <label htmlFor="confirm">Xác nhận mật khẩu</label>
            <input
              id="confirm"
              type={showConfirm ? 'text' : 'password'}
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              required
            />
            {renderToggle(showConfirm, setShowConfirm)}
          </div>

          <button type="submit" className="profile-update-btn" disabled={loading}>
            {loading ? 'Đang xử lý…' : 'Đổi mật khẩu'}
          </button>

          <p className="profile-change-password">
            Quay lại <Link to="/profile">trang cá nhân</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
