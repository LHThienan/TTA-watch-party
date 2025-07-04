import { httpGet, httpPost } from '../HttpRequestService';

// gọi đúng endpoint BE: GET /api/watchhistory
const BASE = '/watchhistory';

/** Lấy toàn bộ lịch sử xem */
export async function getWatchedMedias() {
  return httpGet(BASE);
}
export async function getWatchedEpisodes(mediaId, seasonNumber) {
  return httpGet(`${BASE}/${mediaId}/${seasonNumber}`);
}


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
