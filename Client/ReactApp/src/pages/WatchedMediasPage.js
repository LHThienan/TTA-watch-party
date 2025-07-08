// src/pages/WatchedMediasPage.js
import React, { useEffect, useState } from 'react';
import MediasVerticalList from '../components/media/list/MediasVerticalList';
import * as watchHistoryApi from '../services/api/watchHistoryApi';
import { mediasInfoApi } from '../services/api';

export default function WatchedMediasPage({ onMediaClick }) {
  const [entries, setEntries] = useState([]); // array of media details + progress
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      // 1) Lấy raw history
      const history = (await watchHistoryApi.getWatchedMedias()) || [];

      // 2) Với mỗi record, nếu có mediaId thì fetch detail, gán progress
      const withDetails = await Promise.all(
        history.map(async (h) => {
          const id = h.mediaId;               // chắc chắn là property đúng
          if (!id) return null;              // bỏ qua nếu thiếu
          try {
            const det = await mediasInfoApi.getMediaDetails(id);
            det.progress = h.totalDuration
              ? (h.currentTime / h.totalDuration) * 100
              : 0;
            return det;
          } catch (err) {
            console.warn(`Failed to load details for ${id}:`, err);
            return null;                     // bỏ qua entry lỗi
          }
        })
      );

      // 3) Lọc null và cập nhật state
      setEntries(withDetails.filter((x) => x));
      setLoading(false);
    })();
  }, []);

  return (
    <MediasVerticalList
      title={entries.length > 0 ? 'Watch History' : 'No watched yet'}
      loadingProgressVisible={loading}
      medias={entries}
      onMediaClick={(m) => onMediaClick(m.id)}
    />
  );
}
