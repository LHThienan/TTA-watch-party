import React, { useState, useContext } from 'react';
import { httpPost } from '../services/HttpRequestService';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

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
        await httpPost('/Auth/register', {
          email,
          password: pwd,
          displayName: name,
          avatarUrl: ''
        });
        alert('Đăng ký thành công! Hãy đăng nhập.');
        setIsRegister(false);
      } else {
        const res = await httpPost('/Auth/login', {
          email,
          password: pwd
        });
        login(res.token);
        nav('/'); // về Home
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: 'auto' }}>
      <h2>{isRegister ? 'Đăng ký' : 'Đăng nhập'}</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="email"
            style={{ width: '100%' }}
          />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label htmlFor="password">Mật khẩu</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Mật khẩu"
            value={pwd}
            onChange={e => setPwd(e.target.value)}
            required
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            style={{ width: '100%' }}
          />
        </div>
        {isRegister && (
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="displayName">Tên hiển thị</label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              placeholder="Tên hiển thị"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              style={{ width: '100%' }}
            />
          </div>
        )}
        <button type="submit" style={{ width: '100%', padding: '8px' }}>
          {isRegister ? 'Đăng ký' : 'Đăng nhập'}
        </button>
      </form>
      <p style={{ marginTop: 16 }}>
        {isRegister
          ? <>Bạn đã có tài khoản? <button onClick={() => setIsRegister(false)} style={{ color: 'blue', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>Đăng nhập</button></>
          : <>Chưa có tài khoản? <button onClick={() => setIsRegister(true)} style={{ color: 'blue', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>Đăng ký</button></>
        }
      </p>
    </div>
  );
}
