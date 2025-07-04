// src/pages/MediaFullPresentation.js
import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";

import "../style/css/media-presentation-page.css";
import "../style/css/animations.css";

import BackIcon from "../assets/back.svg";
import TrailerVideoIcon from "../assets/trailer_video.svg";
import PlusIcon from "../assets/plus.svg";
import MinusIcon from "../assets/minus.svg";
import PlayIcon from "../assets/play.svg";
import RestartIcon from "../assets/restart.svg";

import CircularProgressBar from "../components/common/CircularProgressBar";
import ProgressionBar from "../components/common/ProgressionBar";
import Button from "../components/common/Button";
import Toast from "../components/common/Toast";

import ModalMediaTrailer from "../components/modal/ModalMediaTrailer";
import ModalEpisodeSelector from "../components/modal/ModalEpisodeSelector";
import MediasHorizontalList from "../components/media/list/MediasHorizontalList";
import NativeMediaPlayer from "../components/video/NativeMediaPlayer";
import {
  mediaSourcesApi,
  mediasInfoApi,
  bookmarkApi,
  watchHistoryApi,
} from "../services/api";
import { ToTimeFormat } from "../helpers/timeFormatHelper";
import { eventsNames, raiseEvent } from "../helpers/eventHelper";

// Import sample.mp4 để fallback
import sampleVideo from "../assets/sample.mp4";

export default function MediaFullPresentation({
  onSimilarMediaClick,
  onCloseClick,
}) {
  const { id } = useParams();
  const mediaId = Number(id) || id;

  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState({});
  const [progression, setProgression] = useState({});
  const [shouldRestart, setShouldRestart] = useState(false);

  const [versions, setVersions] = useState([]);
  const [loadingVersions, setLoadingVersions] = useState(false);

  const [subtitles, setSubtitles] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);

  const [showPlayer, setShowPlayer] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [showSelector, setShowSelector] = useState(false);
  const [toast, setToast] = useState({ visible: false, msg: "" });

  const [bookmarked, setBookmarked] = useState(false);
  const [toggling, setToggling] = useState(false);

  const [similar, setSimilar] = useState([]);
  const selectedEp = useRef({ seasonNumber: 1, episodeNumber: 1 });

  // PHÂN BIỆT MOVIE vs SERIES
  const isSeries = details.seasonsCount > 0;

  useEffect(() => {
    async function loadPage() {
      if (!mediaId) return;
      try {
        // 1. chi tiết
        const det = await mediasInfoApi.getMediaDetails(mediaId);
        setDetails(det);

        // 2. lịch sử
        const hist = await watchHistoryApi.getLastWatchedMediaInfo(mediaId);
        if (hist) {
          selectedEp.current = {
            seasonNumber: hist.seasonNumber,
            episodeNumber: hist.episodeNumber,
          };
          setProgression({
            progression: hist.currentTime / hist.totalDuration,
            remainingTime: hist.totalDuration - hist.currentTime,
            currentTime: hist.currentTime,
            videoSource: hist.videoSource,
          });
        }

        // 3. resources (versions + subtitles)
        if (det.seasonsCount > 0) {
          await fetchSeriesResources(det, selectedEp.current);
        } else {
          await fetchMovieResources(det);
        }

        // 4. similar
        const sim = await mediasInfoApi.getSimilarMedias(mediaId);
        setSimilar(sim);

        // 5. bookmark
        const isBm = await bookmarkApi.isMediaBookmarked(mediaId);
        setBookmarked(isBm);
      } catch (err) {
        console.error("Lỗi load page:", err);
      } finally {
        setLoading(false);
      }
    }
    loadPage();
  }, [mediaId]);
  // CHỈ CHO SERIES
  // --- Giả sử subtitlesApi trả về array of { url, language } ---
  // CHỈ CHO SERIES
  async function fetchSeriesResources(det, { seasonNumber, episodeNumber }) {
    setLoadingVersions(true);
    try {
      // Lấy mảng nguồn gốc
      const raw =
        (await mediaSourcesApi.getAvailableVersionsSources(
          det.id,
          det.title,
          det.year,
          det.imdbId,
          seasonNumber,
          episodeNumber
        )) || [];

      // Lọc unique theo quality
      const qualities = raw.map((v) => v.quality);
      const unique = qualities.filter((q, i, arr) => arr.indexOf(q) === i);
      setVersions(unique);
    } catch {
      setVersions([]);
    } finally {
      setLoadingVersions(false);
    }

    setLoadingSubs(true);
    try {
      const rawSubs =
        (await mediaSourcesApi.getAvailableSubtitles(
          det.imdbId,
          seasonNumber,
          episodeNumber
        )) || [];

      // Lọc unique subtitles
      const langs = rawSubs.map((s) => s.language || "");
      const uniqueLangs = [
        ...new Set(langs.map((l) => l.toUpperCase())),
      ].filter((l) => l);
      setSubtitles(uniqueLangs);
    } catch {
      setSubtitles([]);
    } finally {
      setLoadingSubs(false);
    }
  }

  async function fetchMovieResources(det) {
    setLoadingVersions(true);
    try {
      const raw =
        (await mediaSourcesApi.getAvailableVersionsSources(
          det.id,
          det.title,
          det.year,
          null,
          null,
          null
        )) || [];
      // 1) Lấy ra mảng chất lượng
      const qualities = raw.map((v) => v.quality);
      // 2) Lọc trùng
      const unique = qualities.filter((q, i, arr) => arr.indexOf(q) === i);
      setVersions(unique);
    } catch {
      setVersions([]);
    } finally {
      setLoadingVersions(false);
    }

    setLoadingSubs(true);
    try {
      const rawSubs =
        (await mediaSourcesApi.getAvailableSubtitles(det.imdbId, null, null)) ||
        [];

      // 1. trích ra ngôn ngữ
      const langs = rawSubs.map((s) => s.language || s.Language || "");

      // 2. chuyển thành chữ hoa (nếu muốn chuẩn hoá) và lọc trùng
      const uniqueLangs = [
        ...new Set(langs.map((l) => l.toUpperCase())),
      ].filter((l) => l); // bỏ rỗng

      setSubtitles(uniqueLangs);
    } catch {
      setSubtitles([]);
    } finally {
      setLoadingSubs(false);
    }
  }
  // ... phần còn lại không đổi ...
  const toggleBookmark = async () => {
    setToggling(true);
    const success = bookmarked
      ? await bookmarkApi.unbookmarkMedia(details)
      : await bookmarkApi.bookmarkMedia(details);
    if (success) {
      setBookmarked(!bookmarked);
      showToast(bookmarked ? "Đã xóa khỏi danh sách" : "Đã thêm vào danh sách");
      raiseEvent(eventsNames.bookmarkUpdated);
    } else {
      showToast("Thao tác thất bại");
    }
    setToggling(false);
  };

  const showToast = (msg) => {
    setToast({ visible: true, msg });
    setTimeout(() => setToast({ visible: false, msg: "" }), 3000);
  };

  const onEpisodeSelected = (seasonNumber, episodeNumber, hist) => {
    selectedEp.current = { seasonNumber, episodeNumber };
    setShowSelector(false);
    fetchSeriesResources(details, selectedEp.current);
    if (hist) {
      setProgression({
        progression: hist.currentTime / hist.totalDuration,
        remainingTime: hist.totalDuration - hist.currentTime,
        currentTime: hist.currentTime,
        videoSource: hist.videoSource,
      });
    } else {
      setProgression({});
    }
  };

  const openPlayer = (restart) => {
    setShouldRestart(restart);
    setShowPlayer(true);
  };

  const noInfoStyle = {
    display: !loading && !details.title ? "flex" : "none",
    flexDirection: "column",
    alignItems: "center",
    marginTop: "10%",
    gap: "10px",
  };

  return (
    <>
      <NativeMediaPlayer
        visible={showPlayer}
        mediaDetails={details}
        currentTime={progression.currentTime}
        shouldRestart={shouldRestart}
        // nếu là series thì progression.videoSource đã chứa URL chính xác
        // nếu là movie thì fallback về /sample.mp4
        videoSource={
          isSeries && progression.videoSource
            ? progression.videoSource
            : sampleVideo
         }
        episodeNumber={selectedEp.current.episodeNumber}
        seasonNumber={selectedEp.current.seasonNumber}
        // mediaSources phải là mảng object với field `filePath` hoặc `url`
        mediaSources={
          isSeries
            ? versions.map((v) => ({
                quality: v.quality || v.Quality,
                url: v.filePath || v.torrentUrl,
              }))
            : [
                {
                  quality: "SD",
                  url: sampleVideo,
                },
              ]
        }
        // subtitlesSources chỉ là mảng string ["EN","FR",...]
        subtitlesSources={subtitles}
        // Khi user pause, ended, close...
        onPause={async (time, duration) => {
          await watchHistoryApi.saveLastWatchedMediaInfo({
            MediaId: String(mediaId),
            SeasonNumber: isSeries ? selectedEp.current.seasonNumber : 0,
            EpisodeNumber: isSeries ? selectedEp.current.episodeNumber : 0,
            CurrentTime: time,
            TotalDuration: duration,
            VideoSource: isSeries ? progression.videoSource : "/sample.mp4",
          });
          // Cập nhật progression ngay lập tức
          setProgression({
            progression: time / duration,
            remainingTime: duration - time,
            currentTime: time,
            videoSource: isSeries && progression.videoSource
              ? progression.videoSource
              : sampleVideo,
          });
          // Phát event để WatchedMediasPage reload
          window.dispatchEvent(new Event('watchHistoryUpdated'));
        }}
         onEnded={async (time, duration) => {
          await watchHistoryApi.saveLastWatchedMediaInfo({
            MediaId: String(mediaId),
            SeasonNumber: isSeries ? selectedEp.current.seasonNumber : 0,
            EpisodeNumber: isSeries ? selectedEp.current.episodeNumber : 0,
            CurrentTime: time,
            TotalDuration: duration,
            VideoSource: isSeries && progression.videoSource
            ? progression.videoSource
            : sampleVideo,
          });
          window.dispatchEvent(new Event('watchHistoryUpdated'));
         }}
        onCloseClick={() => setShowPlayer(false)}
      />

      <CircularProgressBar size="x-large" position="center" visible={loading} />

      <ModalMediaTrailer
        visible={showTrailer}
        youtubeTrailerUrl={details.youtubeTrailerUrl}
        onCloseClick={() => setShowTrailer(false)}
      />

      {details.seasonsCount > 0 && (
        <ModalEpisodeSelector
          visible={showSelector}
          serieId={details.id}
          numberOfSeasons={details.seasonsCount}
          defaultSeasonNumber={selectedEp.current.seasonNumber}
          onEpisodeSelected={onEpisodeSelected}
          onCloseClick={() => setShowSelector(false)}
        />
      )}

      <Toast message={toast.msg} visible={toast.visible} />

      {/* Khi không tìm thấy media */}
      <div style={noInfoStyle}>
        <h3>Không tìm thấy thông tin media</h3>
        <Button color="red" text="Quay lại" onClick={onCloseClick} />
      </div>

      {/* Nội dung chính */}
      {!loading && details.title && (
        <div className="media-presentation-page-container fade-in">
          <div className="back-btn-container">
            <Button
              imgSrc={BackIcon}
              color="transparent"
              rounded
              onClick={onCloseClick}
            />
          </div>
          <div
            className="presentation"
            style={{ backgroundImage: `url(${details.backgroundImageUrl})` }}
          >
            <div className="info-container">
              <div className="info-section-top">
                <div className="title">
                  {details.logoImageUrl ? (
                    <img src={details.logoImageUrl} alt="" />
                  ) : (
                    <h1>{details.title}</h1>
                  )}
                </div>
                <div className="metadata-list">
                  <h3 className="metadata-item">{details.rating.toFixed(1)}</h3>
                  <h3 className="metadata-item">{details.year}</h3>
                  {details.duration && (
                    <h3 className="metadata-item">
                      {ToTimeFormat(details.duration)}
                    </h3>
                  )}
                  <h3 className="metadata-item">
                    {details.genres.map((g) => g.name).join(" • ")}
                  </h3>
                </div>

                {progression.progression > 0 && (
                  <div className="watch-progression">
                    <ProgressionBar
                      width="100%"
                      value={progression.progression * 100}
                    />
                    <h3>
                      {ToTimeFormat(progression.remainingTime / 60)} còn lại
                    </h3>
                  </div>
                )}

                <div className="actions-container">
                  {details.seasonsCount > 0 && (
                    <Button
                      text={`Season ${selectedEp.current.seasonNumber} Episode ${selectedEp.current.episodeNumber}`}
                      color="white"
                      onClick={() => setShowSelector(true)}
                    />
                  )}
                  <Button
                    imgSrc={PlayIcon}
                    disabled={isSeries && versions.length === 0}
                    text={progression.progression ? "Tiếp tục" : "Phát"}
                    color="red"
                    onClick={() => openPlayer(false)}
                  />
                  {progression.progression > 0 && (
                    <Button
                      imgSrc={RestartIcon}
                      disabled={versions.length === 0}
                      rounded
                      color="white"
                      onClick={() => openPlayer(true)}
                    />
                  )}
                  <Button
                    imgSrc={TrailerVideoIcon}
                    disabled={!details.youtubeTrailerUrl}
                    color="transparent"
                    rounded
                    onClick={() => setShowTrailer(true)}
                  />
                  <Button
                    imgSrc={bookmarked ? MinusIcon : PlusIcon}
                    disabled={toggling}
                    color="transparent"
                    rounded
                    onClick={toggleBookmark}
                  />
                </div>
              </div>

              <div className="info-section-bottom">
                <div className="available-resources">
                  <AvailableItems
                    title="Versions"
                    isLoading={loadingVersions}
                    itemsList={versions} // ['720p','1080p',…]
                    emptyMessage="Chưa có phiên bản"
                  />
                  <AvailableItems
                    title="Subtitles"
                    isLoading={loadingSubs}
                    itemsList={subtitles} // ['FR','EN']
                    emptyMessage="Chưa có phụ đề"
                  />
                </div>
                <div className="media-details">
                  <TitleAndContent
                    title="Đạo diễn"
                    content={details.director}
                  />
                  <TitleAndContent
                    title="Dàn diễn viên"
                    content={details.cast}
                  />
                  <p>{details.synopsis}</p>
                </div>

                {similar.length > 0 && (
                  <MediasHorizontalList
                    medias={similar}
                    alignLeft
                    title="Có thể bạn cũng thích"
                    onMediaClick={(m) => onSimilarMediaClick(m.id)}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Component phụ trợ cho danh sách Versions / Subtitles
function AvailableItems({ title, itemsList, emptyMessage, isLoading }) {
  const content = isLoading ? (
    <CircularProgressBar size="small" visible />
  ) : itemsList.length > 0 ? (
    itemsList.join(", ")
  ) : (
    emptyMessage
  );

  return (
    <div style={{ width: 220 }}>
      <h3 className="title">{title}</h3>
      <h3 className="content">{content}</h3>
    </div>
  );
}
// Component phụ trợ cho tiêu đề và nội dung (Director / Cast)
function TitleAndContent({ title, content }) {
  if (!content) return null;
  return (
    <div className="title-and-content">
      <h3 className="title">{title}</h3>
      <h3 className="content">{content}</h3>
    </div>
  );
}
