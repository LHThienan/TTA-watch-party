// src/services/api/HttpRequestService.js
const DEFAULT_HOST = 'http://localhost:5000';
const API_PATH     = '/api';
const HOST = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace(/\/$/, '')
  : DEFAULT_HOST;
const BASE = `${HOST}${API_PATH}`;

function buildUrl(path, qs) {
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
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`HTTP ${res.status} – ${res.statusText}`);
  }
  if (!deserialize || !text) return null;
  try { return JSON.parse(text); }
  catch { return null; }
}

export async function httpGet(path, qs) {
  return sendRequest(path, qs, { method: 'GET' }, true);
}
export async function httpPost(path, body) {
  return sendRequest(path, null,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    true
  );
}
export async function httpPut(path, qs, body) {
  return sendRequest(path, qs,
    { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    true
  );
}
export async function httpDelete(path, qs) {
  return sendRequest(path, qs, { method: 'DELETE' }, true);
}
export async function getTorrentFiles(torrentUrl) {
  // encode URL thành base64
  const base64TorrentUrl = window.btoa(torrentUrl);

  // đặt đúng tên param (chữ T hoa)
  const parameters = [
    { name: "base64TorrentUrl", value: base64TorrentUrl }
  ];

  // chỉ truyền "torrent/files", HttpRequestService sẽ nối thành "/api/torrent/files"
  return await httpGet("torrent/files", parameters);
}

export async function getTorrentHistory() {
  // chỉ truyền "torrent/history"
  return await httpGet("torrent/history");
}