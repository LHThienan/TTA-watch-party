// src/pages/WatchedMediasPage.js
import React, { useEffect, useState } from 'react';
import MediasVerticalList from '../components/media/list/MediasVerticalList';
import * as watchHistoryApi from '../services/api/watchHistoryApi';
import { mediasInfoApi } from '../services/api';

export default function WatchedMediasPage({ onMediaClick }) {
  const [entries, setEntries] = useState([]);   // array of media details + progress
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const history = await watchHistoryApi.getWatchedMedias() || [];
      const withDetails = await Promise.all(
        history.map(async h => {
          const det = await mediasInfoApi.getMediaDetails(h.mediaId);
          det.progress = h.totalDuration
            ? (h.currentTime / h.totalDuration) * 100
            : 0;
          return det;
        })
      );
      setEntries(withDetails);
      setLoading(false);
    })();
  }, []);

  return (
    <MediasVerticalList
      title={entries.length > 0 ? 'Watch History' : 'No watched yet'}
      loadingProgressVisible={loading}
      medias={entries}
      // mỗi phần tử `m` tại đây là object Det (có .id), ta lấy id rồi đẩy lên layout
      onMediaClick={m => onMediaClick(m.id)}
    />
  );
}
