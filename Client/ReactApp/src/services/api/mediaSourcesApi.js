// src/services/api/mediaSourcesApi.js
import { httpGet } from '../HttpRequestService';

const BASE = '/mediasource';
const SUBS_BASE = '/mediasubtitle';

/**
 * Trả về mảng MediaSource:
 *   { Quality, FilePath?, TorrentUrl? }
 */
export async function getMovieVfSources(mediaId, title, year) {
  return httpGet(`${BASE}/movies/vf`, [
    { name: 'mediaId', value: mediaId },
    { name: 'title',   value: title   },
    { name: 'year',    value: year    },
  ]);
}

export async function getMovieVoSources(title, year) {
  return httpGet(`${BASE}/movies/vo`, [
    { name: 'title', value: title },
    { name: 'year',  value: year  },
  ]);
}

export async function getSeriesVfSources(mediaId, title, seasonNumber, episodeNumber) {
  return httpGet(`${BASE}/series/vf`, [
    { name: 'mediaId',       value: mediaId       },
    { name: 'title',         value: title         },
    { name: 'seasonNumber',  value: seasonNumber  },
    { name: 'episodeNumber', value: episodeNumber },
  ]);
}

export async function getSeriesVoSources(imdbId, title, seasonNumber, episodeNumber) {
  return httpGet(`${BASE}/series/vo`, [
    { name: 'imdbId',        value: imdbId        },
    { name: 'title',         value: title         },
    { name: 'seasonNumber',  value: seasonNumber  },
    { name: 'episodeNumber', value: episodeNumber },
  ]);
}

/**
 * Gộp VF + VO cho movie hoặc series
 */
export async function getAvailableVersionsSources(
  mediaId, title, year, imdbId, seasonNumber, episodeNumber
) {
  if (seasonNumber != null && episodeNumber != null) {
    const [vfList, voList] = await Promise.all([
      getSeriesVfSources(mediaId, title, seasonNumber, episodeNumber),
      getSeriesVoSources(imdbId, title, seasonNumber, episodeNumber),
    ]);
    return [
      ...(vfList || []),
      ...(voList || []),
    ];
  } else {
    const [vfList, voList] = await Promise.all([
      getMovieVfSources(mediaId, title, year),
      getMovieVoSources(title, year),
    ]);
    return [
      ...(vfList || []),
      ...(voList || []),
    ];
  }
}

/**
 * Subtitles FR + EN → trả về mảng { language, url }
 */
export async function getAvailableSubtitles(imdbId, seasonNumber, episodeNumber) {
  if (seasonNumber != null && episodeNumber != null) {
    // series subtitles: FR và EN
    const [frUrls, enUrls] = await Promise.all([
      httpGet(`${SUBS_BASE}/series/fr`, [
        { name: 'imdbId',       value: imdbId       },
        { name: 'seasonNumber', value: seasonNumber },
        { name: 'episodeNumber',value: episodeNumber },
      ]),
      httpGet(`${SUBS_BASE}/series/en`, [
        { name: 'imdbId',       value: imdbId       },
        { name: 'seasonNumber', value: seasonNumber },
        { name: 'episodeNumber',value: episodeNumber },
      ]),
    ]);
    return [
      ...(Array.isArray(frUrls) ? frUrls.map(url => ({ language: 'FR', url })) : []),
      ...(Array.isArray(enUrls) ? enUrls.map(url => ({ language: 'EN', url })) : []),
    ];
  } else {
    // movie subtitles: FR và EN
    const [frUrls, enUrls] = await Promise.all([
      httpGet(`${SUBS_BASE}/movies/fr`, [{ name: 'imdbId', value: imdbId }]),
      httpGet(`${SUBS_BASE}/movies/en`, [{ name: 'imdbId', value: imdbId }]),
    ]);
    return [
      ...(Array.isArray(frUrls) ? frUrls.map(url => ({ language: 'FR', url })) : []),
      ...(Array.isArray(enUrls) ? enUrls.map(url => ({ language: 'EN', url })) : []),
    ];
  }
}
