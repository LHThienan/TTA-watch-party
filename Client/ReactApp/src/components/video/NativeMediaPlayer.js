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
  onPause,      // mới
  onEnded,      // mới
}) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (!visible) return;
    const vid = videoRef.current;
    vid.currentTime = shouldRestart ? 0 : currentTime;
    vid.play().catch(console.error);

    const handlePause = () => onPause?.(vid.currentTime, vid.duration);
    const handleEnded = () => onEnded?.(vid.duration, vid.duration);

    vid.addEventListener('pause', handlePause);
    vid.addEventListener('ended', handleEnded);

    return () => {
      vid.pause();
      vid.removeEventListener('pause', handlePause);
      vid.removeEventListener('ended', handleEnded);
    };
  }, [visible, shouldRestart, currentTime, onPause, onEnded]);

  if (!visible) return null;
  return (
    <ModalWindow
      visible={visible}
      onCloseClick={onCloseClick}
      content={
        <div className="native-media-player-container">
          <button className="nmp-close-btn" onClick={onCloseClick}>×</button>
          <video ref={videoRef} controls className="nmp-video">
            {mediaSources.length > 0
              ? mediaSources.map((src, i) => <source key={i} src={src.url} type="video/mp4" />)
              : <source src={videoSource} type="video/mp4" />
            }
            {subtitlesSources.map((sub, i) => (
              <track key={i}
                     label={sub.language}
                     kind="subtitles"
                     srcLang={sub.language}
                     src={sub.url}
                     default={i === 0} />
            ))}
          </video>
        </div>
      }
    />
  );
}
