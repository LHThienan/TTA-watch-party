import { httpGet } from '../HttpRequestService';
const BASE = '/api/subtitles';  // sửa lại route của controller thành [Route("api/subtitles")]

export async function getMovieSubtitlesFr(imdbId) {
  return httpGet(`${BASE}/movies/fr`, [
    { name: 'imdbId', value: imdbId }
  ]);
}
export async function getMovieSubtitlesEn(imdbId) {
  return httpGet(`${BASE}/movies/en`, [
    { name: 'imdbId', value: imdbId }
  ]);
}

export async function getSeriesSubtitlesFr(imdbId, seasonNumber, episodeNumber) {
  return httpGet(`${BASE}/series/fr`, [
    { name: 'imdbId',        value: imdbId        },
    { name: 'seasonNumber',  value: seasonNumber  },
    { name: 'episodeNumber', value: episodeNumber }
  ]);
}
export async function getSeriesSubtitlesEn(imdbId, seasonNumber, episodeNumber) {
  return httpGet(`${BASE}/series/en`, [
    { name: 'imdbId',        value: imdbId        },
    { name: 'seasonNumber',  value: seasonNumber  },
    { name: 'episodeNumber', value: episodeNumber }
  ]);
}

export async function getAvailableSubtitles(imdbId, seasonNumber, episodeNumber) {
  if (seasonNumber != null && episodeNumber != null) {
    const [fr, en] = await Promise.all([
      getSeriesSubtitlesFr(imdbId, seasonNumber, episodeNumber),
      getSeriesSubtitlesEn(imdbId, seasonNumber, episodeNumber)
    ]);
    return [
      ...(fr || []).map(url => ({ language: 'FR', url })),
      ...(en || []).map(url => ({ language: 'EN', url })),
    ];
  } else {
    const [fr, en] = await Promise.all([
      getMovieSubtitlesFr(imdbId),
      getMovieSubtitlesEn(imdbId)
    ]);
    return [
      ...(fr || []).map(url => ({ language: 'FR', url })),
      ...(en || []).map(url => ({ language: 'EN', url })),
    ];
  }
}
