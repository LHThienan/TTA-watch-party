// src/services/api/bookmarkApi.js

import AppMode from "../appMode";
import { httpGet, httpPut, httpDelete } from "../HttpRequestService";

/**
 * Thêm media vào bookmark
 */
export async function bookmarkMedia(mediaDto) {
  try {
    await httpPut(
      `${AppMode.getActiveMode().urlKey}/bookmarks`,
      /* params */ null,
      /* body */   mediaDto,
      /* auth */   true
    );
    return true;
  } catch (err) {
    console.error("bookmarkMedia error:", err);
    return false;
  }
}

/**
 * Xóa media khỏi bookmark
 */
export async function unbookmarkMedia(mediaDto) {
  try {
    await httpDelete(
      `${AppMode.getActiveMode().urlKey}/bookmarks?id=${mediaDto.id}`,
      /* params */ null,
      /* body */   null,
      /* auth */   true
    );
    return true;
  } catch (err) {
    console.error("unbookmarkMedia error:", err);
    return false;
  }
}

/**
 * Kiểm tra media đã được bookmark chưa (trả về true/false)
 */
export async function isMediaBookmarked(mediaId) {
  try {
    const parameters = [{ name: 'id', value: mediaId }];
    return await httpGet(
      `${AppMode.getActiveMode().urlKey}/bookmarks/exists`,
      parameters,
      /* auth? */ true
    );
  } catch (err) {
    console.error("isMediaBookmarked error:", err);
    return false;
  }
}

/**
 * Lấy danh sách toàn bộ medias đã bookmark
 */
export async function getBookmarkedMedias() {
  try {
    return await httpGet(
      `${AppMode.getActiveMode().urlKey}/bookmarks`,
      /* params */ null,
      /* auth? */  true
    );
  } catch (err) {
    console.error("getBookmarkedMedias error:", err);
    return [];
  }
}
