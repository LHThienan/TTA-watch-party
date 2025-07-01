import { httpGet } from '../HttpRequestService'; 

const BASE      = '/mediasource';
const SUBS_BASE = '/mediasubtitle';

/** VF movie */
export async function getMovieVfSources(mediaId, title, year) {
  return httpGet(`${BASE}/movies/vf`, [
    { name: 'mediaId', value: mediaId },
    { name: 'title',   value: title   },
    { name: 'year',    value: year    },
  ]);
}

/** VO movie */
export async function getMovieVoSources(title, year) {
  return httpGet(`${BASE}/movies/vo`, [
    { name: 'title', value: title },
    { name: 'year',  value: year  },
  ]);
}

/** VF series */
export async function getSeriesVfSources(seriesMediaId, title, seasonNumber, episodeNumber) {
  return httpGet(`${BASE}/series/vf`, [ [
    { name: 'mediaId',       value: seriesMediaId       },
    { name: 'title',         value: title         },
    { name: 'seasonNumber',  value: seasonNumber  },
    { name: 'episodeNumber', value: episodeNumber },
  ] ]);
}

/** VO series */
export async function getSeriesVoSources(imdbId, title, seasonNumber, episodeNumber) {
  return httpGet(`${BASE}/series/vo`, [
    { name: 'imdbId',        value: imdbId        },
    { name: 'title',         value: title         },
    { name: 'seasonNumber',  value: seasonNumber  },
    { name: 'episodeNumber', value: episodeNumber },
  ]);
}

/** Subtitles (movie hoặc series) */
export async function getAvailableSubtitles(imdbId, seasonNumber, episodeNumber) {
  if (seasonNumber != null && episodeNumber != null) {
    // series subtitles (FR + EN)
    const [fr, en] = await Promise.all([
      httpGet(`${SUBS_BASE}/series/fr`, [
        { name: 'imdbId', value: imdbId },
        { name: 'seasonNumber',  value: seasonNumber  },
        { name: 'episodeNumber', value: episodeNumber },
      ]),
      httpGet(`${SUBS_BASE}/series/en`, [
        { name: 'imdbId', value: imdbId },
        { name: 'seasonNumber',  value: seasonNumber  },
        { name: 'episodeNumber', value: episodeNumber },
      ]),
    ]);
    return [...(fr || []), ...(en || [])];
  } else {
    // movie subtitles (FR + EN)
    const [fr, en] = await Promise.all([
      httpGet(`${SUBS_BASE}/movies/fr`, [{ name: 'imdbId', value: imdbId }]),
      httpGet(`${SUBS_BASE}/movies/en`, [{ name: 'imdbId', value: imdbId }]),
    ]);
    return [...(fr || []), ...(en || [])];
  }
}

/** Gộp VF + VO sources */
export async function getAvailableVersionsSources(
  mediaId, title, year, imdbId, seasonNumber, episodeNumber
) {
  if (seasonNumber != null && episodeNumber != null) {
    const [vf, vo] = await Promise.all([
      getSeriesVfSources(mediaId, title, seasonNumber, episodeNumber),
      getSeriesVoSources(imdbId, title, seasonNumber, episodeNumber),
    ]);
    return [...(vf || []), ...(vo || [])];
  } else {
    const [vf, vo] = await Promise.all([
      getMovieVfSources(mediaId, title, year),
      getMovieVoSources(title, year),
    ]);
    return [...(vf || []), ...(vo || [])];
  }
}
