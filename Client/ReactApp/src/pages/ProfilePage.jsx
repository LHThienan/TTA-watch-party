// src/pages/ProfilePage.jsx
import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate }                 from 'react-router-dom';
import { AuthContext }                       from '../contexts/AuthContext';
import defaultAvatar                         from '../assets/default-avatar.png';
import '../style/css/profile.css';

export default function ProfilePage() {
  const { token, updateProfile } = useContext(AuthContext);
  const navigate                 = useNavigate();

  const [loading, setLoading]    = useState(true);
  const [email, setEmail]        = useState('');
  const [displayName, setDisplayName] = useState('');
  const [gender, setGender]      = useState('notSpecified');
  const [avatarUrl, setAvatarUrl] = useState(defaultAvatar);

  // Load existing profile
  useEffect(() => {
    if (!token) {
      navigate('/auth', { replace: true });
      return;
    }
    (async () => {
      try {
        const res = await fetch('/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Không thể tải thông tin');
        const data = await res.json();
        setEmail(data.email || '');
        setDisplayName(data.name || '');
        setGender(data.gender || 'notSpecified');
        setAvatarUrl(data.avatarUrl || defaultAvatar);
      } catch (err) {
        console.error(err);
        alert('Lỗi khi tải thông tin cá nhân');
      } finally {
        setLoading(false);
      }
    })();
  }, [token, navigate]);

  // Preview new avatar locally
  const handleAvatarChange = e => {
    const file = e.target.files[0];
    if (file) {
      setAvatarUrl(URL.createObjectURL(file));
    }
  };

  // Submit updates
  const handleSubmit = async e => {
    e.preventDefault();
    const form = new FormData();
    form.append('displayName', displayName);
    form.append('gender', gender);
    const fileInput = e.target.avatar.files[0];
    if (fileInput) {
      form.append('avatar', fileInput);
    }

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: form
      });
      if (!res.ok) {
        const err = await res.json().catch(()=>null);
        throw new Error(err?.error || 'Cập nhật thất bại');
      }
      // assume API returns updated profile:
    if (res.status === 204) {
      // no JSON: just update from the local state
      updateProfile({ displayName, avatarUrl });
      } else {
        const updated = await res.json();
        updateProfile({
          displayName: updated.name,
          avatarUrl:   updated.avatarUrl
        });
      }
      alert('Cập nhật thông tin thành công!');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Lỗi khi cập nhật thông tin');
    }
  };

  if (loading) {
    return <div className="profile-wrapper">Đang tải...</div>;
  }

  return (
    <div className="profile-wrapper">
      <div className="profile-card">
        <h2 className="profile-title">Tài khoản</h2>
        <p className="profile-subtitle">Cập nhật thông tin</p>

        <form className="profile-form" onSubmit={handleSubmit}>
          {/* Email (read-only) */}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={email} readOnly />
          </div>

          {/* Display name */}
          <div className="form-group">
            <label htmlFor="displayName">Tên hiển thị</label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="Nhập tên hiển thị"
            />
          </div>

          {/* Gender radios */}
          <div className="form-group">
            <label>Giới tính</label>
            <div className="profile-gender">
              {['male','female','notSpecified'].map(g => (
                <label key={g} className="radio-label" htmlFor={`gender-${g}`}>
                  <input
                    id={`gender-${g}`}
                    name="gender"
                    type="radio"
                    value={g}
                    checked={gender === g}
                    onChange={() => setGender(g)}
                  />
                  <span>
                    {g==='male' ? 'Nam' : g==='female' ? 'Nữ' : 'Khác'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Avatar upload */}
          <div className="form-group">
            <label htmlFor="avatar">Ảnh đại diện</label>
            <div className="profile-avatar-wrapper">
              <img
                src={avatarUrl}
                alt="avatar"
                className="profile-avatar"
                onError={e => e.currentTarget.src = defaultAvatar}
              />
              <label className="upload-btn" htmlFor="avatar">
                Chọn ảnh
              </label>
              <input
                id="avatar"
                name="avatar"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                style={{ display:'none' }}
              />
            </div>
          </div>

          {/* Submit */}
          <button className="profile-update-btn" type="submit">
            Cập nhật
          </button>

          {/* Change password link */}
          <p className="profile-change-password">
            Đổi mật khẩu, nhấn vào <Link to="/change-password">đây</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
