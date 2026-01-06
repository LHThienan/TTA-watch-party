// src/components/video/NativeMediaPlayer.js
import React, { useEffect, useRef } from "react";
import ModalWindow from "../modal/ModalWindow";
import "../../style/css/native-media-player.css";

export default function NativeMediaPlayer({
  visible,
  currentTime = 0,
  shouldRestart = false,
  videoSource,
  mediaSources = [],
  subtitlesSources = [],
  onCloseClick,
  onPause,
  onEnded,
}) {
  const videoRef = useRef(null);

  // 1) Khi modal show hoặc restart/currentTime thay đổi → set time + play
  useEffect(() => {
    if (!visible) return;
    const vid = videoRef.current;

    // Nếu chỉ mở lần đầu thì mới play
    if (shouldRestart || currentTime === 0) {
      vid.currentTime = shouldRestart ? 0 : currentTime;
      vid.play().catch(console.error);
    } else {
      vid.currentTime = currentTime;
    }
  }, [visible, shouldRestart, currentTime]);

  useEffect(() => {
    if (!visible) return;
    videoRef.current.currentTime = currentTime;
  }, [currentTime, visible]);
  // 2) Đăng ký chỉ khi visible
  useEffect(() => {
    if (!visible) return;
    const vid = videoRef.current;
    function handlePause(e) {
      if (e.isTrusted) {
        const dur = vid.duration || 0;
        onPause?.(vid.currentTime, dur);
      }
    }
    function handleEnded() {
      const dur = vid.duration || 0;
      onEnded?.(vid.currentTime, dur);
    }
    vid.addEventListener("pause", handlePause);
    vid.addEventListener("ended", handleEnded);
    return () => {
      vid.removeEventListener("pause", handlePause);
      vid.removeEventListener("ended", handleEnded);
    };
  }, [visible, onPause, onEnded]);

  if (!visible) return null;

  return (
    <ModalWindow
      visible={visible}
      onCloseClick={() => {
        videoRef.current?.pause();
        onCloseClick();
      }}
      content={
        <div className="native-media-player-container">
          <button
            className="nmp-close-btn"
            onClick={() => {
              videoRef.current?.pause();
              onCloseClick();
            }}
          >
            ×
          </button>
          <video ref={videoRef} controls className="nmp-video">
            {mediaSources.length > 0 ? (
              mediaSources.map((src, i) => (
                <source key={i} src={src.url} type="video/mp4" />
              ))
            ) : (
              <source src={videoSource} type="video/mp4" />
            )}
            {subtitlesSources.map((sub, i) => (
              <track
                key={i}
                label={sub.language}
                kind="subtitles"
                srcLang={sub.language}
                src={sub.url}
                default={i === 0}
              />
            ))}
          </video>
        </div>
      }
    />
  );
}
