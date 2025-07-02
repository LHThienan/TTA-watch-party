// src/services/api/watchHistoryApi.js
import AppMode from '../appMode';
import { httpGet, httpPost } from '../HttpRequestService';

// Lưu ý không thêm '/api' vào path
const BASE = '/watchhistory';

// Lấy danh sách đã xem (movies hoặc series)
export async function getWatchedMedias() {
  const prefix = AppMode.getActiveMode().urlKey; // "movies" | "series"
  return httpGet(`${prefix}/watchedmedia`);
}

// Lấy episodes đã xem của series
export async function getWatchedEpisodes(mediaId, seasonNumber) {
  const prefix = AppMode.getActiveMode().urlKey;
  return httpGet(`${prefix}/watchedmedia/${mediaId}/${seasonNumber}`);
}

// Lấy lần cuối cùng xem (404 → null)
export async function getLastWatchedMediaInfo(mediaId) {
  try {
    return await httpGet(`${BASE}/last/${mediaId}`);
  } catch (err) {
    if (err.message.includes('404')) return null;
    throw err;
  }
}

// Lưu lịch sử xem
export async function saveLastWatchedMediaInfo(payload) {
  return httpPost(BASE, payload);
}
