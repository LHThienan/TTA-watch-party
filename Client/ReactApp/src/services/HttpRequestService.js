// src/services/api/HttpRequestService.js

const DEFAULT_HOST = 'http://localhost:5000';
const API_PATH     = '/api';
// Dùng biến môi trường REACT_APP_API_URL nếu có, else DEFAULT_HOST
const HOST = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace(/\/$/, '')
  : DEFAULT_HOST;
const BASE = `${HOST}${API_PATH}`;

/**
 * Loại bỏ dấu '/' thừa và prefix 'api/' nếu người dùng vô tình thêm vào path
 */
function normalizePath(path) {
  return path
    .toString()
    .replace(/^\/+/, '')         // bỏ slash đầu
    .replace(/^api\//i, '');     // bỏ 'api/' nếu có
}

function buildUrl(path, qs) {
  const cleanPath = normalizePath(path);
  const query = qs
    ?.map(p => `${p.name}=${encodeURIComponent(p.value)}`)
    .filter(Boolean)
    .join('&');
  return `${BASE}/${cleanPath}${query ? `?${query}` : ''}`;
}

/**
 * Gửi request, tự động thêm token và bắt 401 để redirect về login.
 * @param {string} path  Đường dẫn (có thể có hoặc không có 'api/' prefix)
 * @param {Array<{name:string,value:string}>} qs  Query params
 * @param {object} options  Fetch options
 * @param {boolean} deserialize  Có parse JSON hay không
 */
async function sendRequest(path, qs, options = {}, deserialize = true) {
  const token = sessionStorage.getItem('token');
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
  const url = buildUrl(path, qs);
  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  if (res.status === 401) {
    // đọc JSON trả về để lấy thông điệp
    let msg = 'Unauthorized';
    try {
      const json = JSON.parse(text);
      msg = json.error || json.title || msg;
    } catch {}
    const err = new Error(msg);
    err.status = 401;
    throw err;
  }
    // NẾU SERVER TRẢ 400 BAD REQUEST (ví dụ khi login sai), parse và throw error.message
  if (res.status === 400) {
    let msg = 'Bad Request';
    try {
      const json = JSON.parse(text);
      msg = json.error || json.title || msg;
    } catch {}
    const err = new Error(msg);
    err.status = 400;
    throw err;
  }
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
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    },
    true
  );
}

export async function httpPut(path, qs, body) {
  return sendRequest(
    path,
    qs,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    },
    true
  );
}

export async function httpDelete(path, qs) {
  return sendRequest(path, qs, { method: 'DELETE' }, true);
}

// Các API chuyên biệt về torrent
export async function getTorrentFiles(torrentUrl) {
  const base64TorrentUrl = window.btoa(torrentUrl);
  return await httpGet('torrent/files', [
    { name: 'base64TorrentUrl', value: base64TorrentUrl }
  ]);
}

export async function getTorrentHistory() {
  return await httpGet('torrent/history');
}
