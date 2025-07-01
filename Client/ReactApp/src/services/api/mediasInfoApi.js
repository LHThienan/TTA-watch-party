import AppMode from '../appMode';
import { httpGet } from '../HttpRequestService';  

/**
 * Tạo prefix chung cho "movies" hoặc "series"
 * (không thêm "/api" vì HttpRequestService đã lo)
 */
function basePath() {
  return AppMode.getActiveMode().urlKey;  // ví dụ "movies" hoặc "series"
}

/** Trending today */
export async function getMediasOfToday() {
  return httpGet(`${basePath()}/mediasoftoday`);
}

/** Platform-specific */
export async function getPopularNetflixMedias() {
  return httpGet(`${basePath()}/netflix`);
}
export async function getPopularDisneyPlusMedias() {
  return httpGet(`${basePath()}/disneyplus`);
}
export async function getPopularAmazonPrimeMedias() {
  return httpGet(`${basePath()}/amazonprime`);
}
export async function getPopularAppleTvMedias() {
  return httpGet(`${basePath()}/appletv`);
}

/** General “popular” & “recommended” */
export async function getPopularMedias() {
  return await httpGet(`${basePath()}/popular`);
}
export async function getRecommandedMedias() {
  return httpGet(`${basePath()}/recommandations`);
}

/** By genre / platform (pagination) */
export async function getMediasByGenre(genreId, page) {
  return httpGet(`${basePath()}/genre/${genreId}/${page}`);
}
export async function getMediasByPlatform(platformId, page) {
  return httpGet(`${basePath()}/platform/${platformId}/${page}`);
}

/** Single media endpoints */
export async function getMediaDetails(mediaId) {
  return httpGet(`${basePath()}/details/${mediaId}`);
}
export async function getSimilarMedias(mediaId) {
  return httpGet(`${basePath()}/similar/${mediaId}`);
}
export async function searchMedias(text) {
  return httpGet(`${basePath()}/search`, [{ name: 't', value: text }]);
}

/** Metadata: genres / platforms */
export async function getMediaGenres() {
  return httpGet(`${basePath()}/genres`);
}
export async function getMediaPlatforms() {
  return httpGet(`${basePath()}/platforms`);
}

/** Series-only: lấy danh sách episodes */
export async function getEpisodes(mediaId, seasonNumber) {
  return httpGet(`${basePath()}/episodes/${mediaId}/${seasonNumber}`);
}
