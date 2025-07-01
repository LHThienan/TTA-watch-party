import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from 'react-router-dom';

import App from './App';
import AuthPage from './pages/AuthPage';
import { AuthProvider, AuthContext } from './contexts/AuthContext';

// PrivateRoute giờ là một route wrapper sử dụng <Outlet>
function PrivateRoute() {
  const { token } = React.useContext(AuthContext);
  return token
    ? <Outlet />                       // nếu đã login, render nested routes
    : <Navigate to="/auth" replace />; // nếu chưa, redirect về /auth
}

const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        {/* Public route */}
        <Route path="/auth" element={<AuthPage />} />

        {/* All routes dưới đây đều phải qua PrivateRoute */}
        <Route element={<PrivateRoute />}>
          {/* App có thể tự define thêm các sub-route bên trong */}
          <Route path="/*" element={<App />} />
        </Route>

        {/* Bắt tất cả path không khớp, chuyển về /auth hoặc 404 tuỳ ý */}
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);
