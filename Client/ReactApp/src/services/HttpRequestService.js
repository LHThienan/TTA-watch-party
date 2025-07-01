// Lấy từ .env: REACT_APP_API_URL=http://localhost:5000
const DEFAULT_HOST = 'http://localhost:5000';
const API_PATH     = '/api';

// nếu có biến môi trường REACT_APP_API_URL, dùng nó; không thì dùng default
const HOST = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace(/\/$/, '')
  : DEFAULT_HOST;

// Base URL cuối cùng: e.g. "http://localhost:5000/api"
const BASE = `${HOST}${API_PATH}`;

function buildUrl(path, qs) {
  // path có thể viết "/watchhistory/last/1" hoặc "watchhistory/last/1"
  const clean = path.replace(/^\/+/, '');  
  const q = qs
    ?.map(p => `${p.name}=${encodeURIComponent(p.value)}`)
    .filter(x => x)
    .join('&');
  return `${BASE}/${clean}${q ? `?${q}` : ''}`;
}

async function sendRequest(path, qs, options = {}, deserialize = true) {
  const token = localStorage.getItem('token');
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };

  const res = await fetch(buildUrl(path, qs), { ...options, headers });
  const text = await res.text();

  // 404 được coi là "chưa có dữ liệu", trả về null
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`HTTP ${res.status} – ${res.statusText}`);
  }

  if (!deserialize || !text) return null;
  try { 
    return JSON.parse(text); 
  } catch {
    return null;
  }
}

export async function httpGet(path, qs) {
  return sendRequest(path, qs, { method: 'GET' }, true);
}

export async function httpPost(path, body) {
  return sendRequest(
    path,
    null,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    true
  );
}

export async function httpPut(path, qs, body) {
  return sendRequest(
    path,
    qs,
    { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    true
  );
}

export async function httpDelete(path, qs) {
  return sendRequest(path, qs, { method: 'DELETE' }, true);
}
