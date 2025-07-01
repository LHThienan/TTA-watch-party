import AppMode from '../appMode';
import { httpGet, httpPost } from '../HttpRequestService'; 

// NOTE: không thêm '/api' ở đây, HttpRequestService sẽ tự thêm
const BASE = 'watchhistory';

/**
 * Lấy lịch sử cuối cùng của 1 media (404 => null)
 * GET /api/watchhistory/last/:mediaId
 */
export async function getLastWatchedMediaInfo(mediaId) {
  try {
    // chỉ dùng "watchhistory/…", HttpRequestService sẽ tự nối thành /api/watchhistory/…
    return await httpGet(`watchhistory/last/${mediaId}`);
  } catch (err) {
    if (err.message.includes('404')) return null;
    throw err;
  }
}
/** Lưu lịch sử xem
 * POST /api/watchhistory
 */
export async function saveLastWatchedMediaInfo(payload) {
  return httpPost(`watchhistory`, payload);
}

/**
 * Các endpoint chung trong MoviesController/SeriesController:
 * GET /api/<mode>/watchedmedia
 */
export async function getWatchedMedias() {
  const prefix = AppMode.getActiveMode().urlKey; // "movies" hoặc "series"
  return httpGet(`${prefix}/watchedmedia`);
}

/**
 * GET /api/<mode>/watchedmedia/:mediaId/:seasonNumber
 */
export async function getWatchedEpisodes(mediaId, seasonNumber) {
  const prefix = AppMode.getActiveMode().urlKey;
  return httpGet(`${prefix}/watchedmedia/${mediaId}/${seasonNumber}`);
}
