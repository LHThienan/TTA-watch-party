import React, { useState, useContext } from 'react';
import { httpPost } from '../services/HttpRequestService';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo_full.svg';
import '../style/css/AuthPage.css';

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [pwd,   setPwd]   = useState('');
  const [name,  setName]  = useState('');
  const { login } = useContext(AuthContext);
  const nav = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (isRegister) {
        await httpPost('api/Auth/register', { email, password: pwd, displayName: name, avatarUrl: '' });
        alert('Đăng ký thành công! Mời bạn đăng nhập.');
        setIsRegister(false);
      } else {
        const res = await httpPost('api/Auth/login', { email, password: pwd });
        if (!res || !res.token) throw new Error('Login thất bại');
        login(res.token);
        nav('/');
      }
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra, vui lòng thử lại.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <img src={logo} alt="Medflix Logo" className="auth-logo" />
        <h2 className="auth-title">{isRegister ? 'Đăng Ký' : 'Đăng Nhập'}</h2>
        <form onSubmit={handleSubmit} className="auth-form">
          <input
            className="auth-input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            className="auth-input"
            type="password"
            placeholder="Mật khẩu"
            value={pwd}
            onChange={e => setPwd(e.target.value)}
            required
          />
          {isRegister && (
            <input
              className="auth-input"
              type="text"
              placeholder="Tên Hiển Thị"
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
          {isRegister
            ? (
              <>Bạn đã có tài khoản?&nbsp;
                <span onClick={() => setIsRegister(false)} className="auth-link">Đăng Nhập</span>
              </>
            ) : (
              <>Chưa có tài khoản?&nbsp;
                <span onClick={() => setIsRegister(true)} className="auth-link">Đăng Ký</span>
              </>
            )
          }
        </p>
      </div>
    </div>
  );
}
