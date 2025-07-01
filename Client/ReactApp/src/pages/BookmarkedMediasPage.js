// src/pages/BookmarkedMediasPage.js
import React, { useEffect, useState, useReducer } from 'react';
import { useNavigate } from 'react-router-dom';
import AppMode from "../services/appMode.js";
import { bookmarkApi } from "../services/api";
import MediasVerticalList from "../components/media/list/MediasVerticalList";
import { addEvent, eventsNames, removeEvent } from "../helpers/eventHelper.js";

export default function BookmarkedMediasPage() {
  const navigate = useNavigate();
  const [mediasBookmarks, setMediasBookmarks] = useState([]);
  const [loadingVisible, setLoadingVisible] = useState(true);

  const titleReducer = (_, mediasLength) => {
    const mediaType = AppMode.getActiveMode().label;
    return mediasLength > 0
      ? `Bookmarked ${mediaType}`
      : `No bookmarked ${mediaType}`;
  };
  const [title, titleDispatch] = useReducer(titleReducer, '');

  useEffect(() => {
    const loadList = async () => {
      const list = await bookmarkApi.getBookmarkedMedias();
      setLoadingVisible(false);
      setMediasBookmarks(list || []);
      titleDispatch((list || []).length);
    };
    loadList();
    addEvent(eventsNames.bookmarkUpdated, loadList);
    return () => removeEvent(eventsNames.bookmarkUpdated, loadList);
  }, []);

  return (
    <MediasVerticalList
      title={title}
      loadingProgressVisible={loadingVisible}
      medias={mediasBookmarks}
      onMediaClick={media => {
        // nếu media là số/string thì chính nó là id
        const id = (typeof media === 'number' || typeof media === 'string')
          ? media
          : (media.id ?? media.mediaId);
        if (!id) {
          console.warn('Không tìm thấy id trong media:', media);
          return;
        }
        navigate(`/media/${id}`);
      }}
    />
  );
}
