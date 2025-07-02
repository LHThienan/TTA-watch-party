// src/components/video/NativeMediaPlayer.js
import React, { useEffect, useRef } from 'react';
import ModalWindow from '../modal/ModalWindow';
import '../../style/css/native-media-player.css';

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

  useEffect(() => {
    if (!visible) return;
    const vid = videoRef.current;

   // Ghi ngay play lần đầu vào lịch sử
   const handlePlay = () => {
     onPause?.(0, vid.duration); // tạm gửi current=0 để tạo record
   };
   vid.addEventListener('play', handlePlay);

    vid.currentTime = shouldRestart ? 0 : currentTime;
    vid.play().catch(console.error);

    const handlePause = () => onPause?.(vid.currentTime, vid.duration);
   const handleEnded = () => onEnded?.(vid.currentTime, vid.duration);

    vid.addEventListener('pause', handlePause);
    vid.addEventListener('ended', handleEnded);

    return () => {
      vid.pause();
      vid.removeEventListener('pause', handlePause);
      vid.removeEventListener('ended', handleEnded);
     vid.removeEventListener('play', handlePlay);
    };
  }, [visible, shouldRestart, currentTime, onPause, onEnded]);

  if (!visible) return null;

  return (
    <ModalWindow
      visible={visible}
     onCloseClick={() => {
       // Khi đóng modal, pause luôn video trước rồi mới hide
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
         >×</button>

          <video ref={videoRef} controls className="nmp-video">
            {mediaSources.length > 0
              ? mediaSources.map((src, i) => (
                  <source key={i} src={src.url} type="video/mp4" />
                ))
              : <source src={videoSource} type="video/mp4" />
            }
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
