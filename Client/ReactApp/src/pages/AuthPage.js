// src/pages/AuthPage.js
import React, { useState, useContext } from 'react';
import { httpPost }    from '../services/HttpRequestService';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import logo            from '../assets/logo_full.svg';
import '../style/css/AuthPage.css';

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail]           = useState('');
  const [pwd,   setPwd]             = useState('');
  const [name,  setName]            = useState('');
  const [errorMsg, setErrorMsg]     = useState('');
  const [errorFor, setErrorFor]     = useState(null);

  const { login } = useContext(AuthContext);
  const nav        = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    setErrorMsg('');
    setErrorFor(null);

    // ─── CHỈNH VALIDATE TRƯỚC KHI GỬI ─────────────────────────────────
    if (isRegister) {
      const val = pwd;

      if (val.length < 8) {
        setErrorMsg('Mật khẩu phải có ít nhất 8 ký tự.');
        setErrorFor('password');
        return;
      }
      if (!/[A-Z]/.test(val)) {
        setErrorMsg('Mật khẩu phải chứa ít nhất 1 chữ hoa (A–Z).');
        setErrorFor('password');
        return;
      }
      if (!/[a-z]/.test(val)) {
        setErrorMsg('Mật khẩu phải chứa ít nhất 1 chữ thường (a–z).');
        setErrorFor('password');
        return;
      }
      if (!/\d/.test(val)) {
        setErrorMsg('Mật khẩu phải chứa ít nhất 1 chữ số (0–9).');
        setErrorFor('password');
        return;
      }
      if (/\s/.test(val)) {
        setErrorMsg('Mật khẩu không được chứa khoảng trắng.');
        setErrorFor('password');
        return;
      }
    }

    try {
      if (isRegister) {
        // Gọi API đăng ký
        await httpPost('/api/auth/register', {
          email,
          password:     pwd,
          displayName:  name,
          avatarUrl:    ''
        });
        alert('Đăng ký thành công! Mời bạn đăng nhập.');
        setIsRegister(false);
      } else {
        // Gọi API đăng nhập
        const res = await httpPost('/api/auth/login', {
          email,
          password: pwd
        });
        if (!res || !res.token) {
          setErrorFor('password');
          throw new Error('Email hoặc mật khẩu không đúng.');
        }
        login(res.token);
        nav('/');
      }
    } catch (err) {
      // Hiển thị lỗi tương ứng
      if (err.status === 400 || err.status === 401) {
        // 400 khi đăng ký (email trùng) hoặc đăng nhập sai
        setErrorFor(isRegister ? 'email' : 'password');
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Có lỗi xảy ra, vui lòng thử lại.');
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <img src={logo} alt="Medflix Logo" className="auth-logo" />
        <h2 className="auth-title">
          {isRegister ? 'Đăng Ký' : 'Đăng Nhập'}
        </h2>

        {/* Banner hiển thị lỗi */}
        {errorMsg && (
          <div className="auth-error">
            {errorMsg.split('\n').map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            className={`auth-input ${errorFor === 'email' ? 'error' : ''}`}
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            className={`auth-input ${errorFor === 'password' ? 'error' : ''}`}
            type="password"
            placeholder="Mật khẩu"
            value={pwd}
            onChange={e => setPwd(e.target.value)}
            required
          />
          {isRegister && (
            <input
              className={`auth-input ${errorFor === 'displayName' ? 'error' : ''}`}
              type="text"
              placeholder="Tên hiển thị"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}
          <button type="submit" className="auth-button">
            {isRegister ? 'Đăng Ký' : 'Đăng Nhập'}
          </button>
        </form>

        <p className="auth-toggle">
          {isRegister ? (
            <>
              Bạn đã có tài khoản?&nbsp;
              <span
                className="auth-link"
                onClick={() => {
                  setIsRegister(false);
                  setErrorMsg('');
                  setErrorFor(null);
                }}
              >
                Đăng Nhập
              </span>
            </>
          ) : (
            <>
              Chưa có tài khoản?&nbsp;
              <span
                className="auth-link"
                onClick={() => {
                  setIsRegister(true);
                  setErrorMsg('');
                  setErrorFor(null);
                }}
              >
                Đăng Ký
              </span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
