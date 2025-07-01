// src/pages/HomePage.js
import "../style/css/home-page.css";
import "../style/css/animations.css";
import MediasCarousel from "../components/media/list/MediasCarouselList";
import MediasHorizontalList from "../components/media/list/MediasHorizontalList";
import CircularProgressBar from "../components/common/CircularProgressBar";

import { mediasInfoApi } from "../services/api";
import { setCache, getCache } from "../services/cacheService";
import AppMode from "../services/appMode";

import { useState, useEffect, useRef, useCallback } from 'react';

function HomePage({ onMediaClick, onReady, onFail }) {
  const [dataLoaded, setDataLoaded] = useState(false);
  const mediaListref = useRef([]);
  const cacheIdRef = useRef("");
  const [mediaLists, setMediaLists] = useState([]);

  const buildCacheId = appMode => `homepage${appMode}`;
  const todayTrendingTitle = "todayTrending";

  const addMedias = (listTitle, medias, insertAtBeginning) => {
    if (!medias?.length) return;

    // 1. Remove any existing section with the same title
    mediaListref.current = mediaListref.current.filter(item => item.title !== listTitle);

    // 2. Add the new section
    const data = { title: listTitle, medias };
    if (insertAtBeginning) mediaListref.current.unshift(data);
    else mediaListref.current.push(data);

    // 3. Update cache & state
    setCache(cacheIdRef.current, mediaListref.current);
    setMediaLists([...mediaListref.current]);
  };

  const loadContent = useCallback(async () => {
    cacheIdRef.current = buildCacheId(AppMode.getActiveMode().label);
    const cacheData = getCache(cacheIdRef.current);

    if (cacheData) {
      mediaListref.current = cacheData;
      setMediaLists(cacheData);
      setDataLoaded(true);
      return;
    }

    // start fresh
    mediaListref.current = [];

    await Promise.all([
      mediasInfoApi.getMediasOfToday()
        .then(m => addMedias(todayTrendingTitle, m)),
      mediasInfoApi.getPopularMedias()
        .then(m => addMedias(`Popular ${AppMode.getActiveMode().label.toLowerCase()}`, m, true)),
      mediasInfoApi.getRecommandedMedias()
        .then(m => addMedias("Recommanded for you", m, true)),
      mediasInfoApi.getPopularNetflixMedias()
        .then(m => addMedias("Popular on Netflix", m)),
      mediasInfoApi.getPopularDisneyPlusMedias()
        .then(m => addMedias("Popular on Disney Plus", m)),
      mediasInfoApi.getPopularAmazonPrimeMedias()
        .then(m => addMedias("Popular on Amazon Prime", m)),
      mediasInfoApi.getPopularAppleTvMedias()
        .then(m => addMedias("Popular on AppleTv", m)),
    ]);

    setDataLoaded(true);
    if (mediaListref.current.length > 0) onReady();
    else onFail();
  }, [onReady, onFail]);

  useEffect(() => {
    loadContent();
    const unsubscribe = AppMode.onAppModeChanged(loadContent);
    return () => typeof unsubscribe === 'function' && unsubscribe();
  }, [loadContent]);

  return (
    <>
      <CircularProgressBar position="center" visible={!dataLoaded} size="x-large" />
      {dataLoaded && (
        <div className="home-page-container fade-in">
          <MediasCarousel
            medias={mediaLists.find(l => l.title === todayTrendingTitle)?.medias}
            onClick={onMediaClick}
          />
          <div className="blur-divider" />
          {mediaLists
            .filter(l => l.title !== todayTrendingTitle)
            .map(list => (
              <MediasHorizontalList
                key={list.title}
                title={list.title}
                medias={list.medias}
                onMediaClick={onMediaClick}
              />
            ))}
        </div>
      )}
    </>
  );
}

export default HomePage;
