// src/pages/WatchPartyPage.js
import React, { useState, useContext, useRef } from "react";
import { AuthContext } from "../contexts/AuthContext";
import EmojiPicker from "emoji-picker-react";
import * as signalR from "@microsoft/signalr";

import "../style/css/watchparty.css";
import Toast from "../components/common/Toast";

export default function WatchPartyPage() {
  // 1) Lấy token, userId và isAdmin từ AuthContext
  const { token, userId, isAdmin } = useContext(AuthContext);

  // 2) Toast state & helper
  const [toast, setToast] = useState({ message: "", visible: false });
  const showToast = (msg) => {
    setToast({ message: msg, visible: true });
    setTimeout(() => setToast({ message: "", visible: false }), 3000);
  };

  // 3) Các state khác
  const [movieIdInput, setMovieIdInput]     = useState("");
  const [roomCode, setRoomCode]             = useState("");
  const [joined, setJoined]                 = useState(false);
  const [msgs, setMsgs]                     = useState([]);
  const [input, setInput]                   = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // 4) State mới: đang mở menu của user nào
  const [actionUserId, setActionUserId] = useState(null);

  const videoRef = useRef(null);
  const connRef  = useRef(null);
  const baseUrl  = (process.env.REACT_APP_API_URL || "").replace(/\/+$/g, "");

  // 5) Thiết lập watch party và kết nối SignalR
  const setupParty = async () => {
    try {
      if (!movieIdInput.trim()) {
        showToast("Vui lòng nhập Movie ID");
        return;
      }
      let code = roomCode.trim();

      // Tạo room nếu cần
      if (!code) {
        const res = await fetch(`${baseUrl}/api/watchparty`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ MovieId: movieIdInput.trim() }),
        });
        if (!res.ok) throw new Error(`Tạo party thất bại (${res.status})`);
        code = (await res.json()).shortCode;
        setRoomCode(code);
      }

      // Join room
      const joinRes = await fetch(`${baseUrl}/api/watchparty/join/${code}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!joinRes.ok)
        throw new Error(`Join party thất bại (${joinRes.status})`);

      // Kết nối SignalR
      const conn = new signalR.HubConnectionBuilder()
        .withUrl(`${baseUrl}/watchpartyHub`, {
          accessTokenFactory: () => token,
        })
        .withAutomaticReconnect()
        .build();

      conn.on("ReceiveMessage", (msg) => setMsgs((ms) => [...ms, msg]));
      conn.on("Play",  () => videoRef.current?.play());
      conn.on("Pause", () => videoRef.current?.pause());
      conn.on("Seek",  (pos) => {
        if (videoRef.current) videoRef.current.currentTime = pos;
      });

      await conn.start();
      await conn.invoke("Join", code);

      connRef.current = conn;
      setJoined(true);
    } catch (err) {
      console.error(err);
      showToast(err.message);
    }
  };

  // 6) Gửi tin nhắn
  const sendMsg = async () => {
    try {
      await connRef.current.invoke("Send", roomCode, input.trim());
      setInput("");
    } catch (err) {
      showToast(err.message);
    }
  };

  // 7) Play / Pause / Seek controls
  const doPlay  = () => connRef.current?.invoke("Play", roomCode);
  const doPause = () => connRef.current?.invoke("Pause", roomCode);
  const doSeek  = () => {
    const t = parseFloat(prompt("Đi đến giây:"));
    if (!isNaN(t)) connRef.current?.invoke("Seek", roomCode, t);
  };

  // 8) Emoji picker
  const onEmojiClick = (emojiData) => {
    setInput((prev) => prev + emojiData.emoji);
  };

  // 9) Nếu chưa join → hiển thị form tạo/join
  if (!joined) {
    return (
      <div className="wp-setup">
        <h2 className="title">Watch Party</h2>
        <input
          id="movieIdInput"
          name="movieId"
          className="wp-input"
          placeholder="Movie ID"
          value={movieIdInput}
          onChange={(e) => setMovieIdInput(e.target.value)}
        />
        <input
          id="roomCodeInput"
          name="roomCode"
          className="wp-input"
          placeholder="Room Code (tùy chọn)"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value)}
        />
        <button className="wp-btn wp-btn--primary" onClick={setupParty}>
          {roomCode ? "Join Party" : "New Party"}
        </button>
        <Toast message={toast.message} visible={toast.visible} />
      </div>
    );
  }

  // 10) Giao diện chính sau khi join
  return (
    <>
      <div className="wp-container">
        <header className="wp-header">
          <span className="wp-room-code">
            Room: <code>{roomCode}</code>
          </span>
        </header>

        <div className="wp-content">
          {/* Video */}
          <div className="wp-video-area">
            <video
              ref={videoRef}
              controls
              src="/sample.mp4"
              className="wp-video-player"
            />
            <div className="wp-controls">
              <button className="wp-btn" onClick={doPlay}>Play</button>
              <button className="wp-btn" onClick={doPause}>Pause</button>
              <button className="wp-btn" onClick={doSeek}>Seek</button>
            </div>
          </div>

          {/* Chat */}
          <div className="wp-chat-area">
            <h3 className="chat-title">Chat</h3>
            <div className="wp-messages">
              {msgs
                .filter((m) => m && m.displayName)
                .map((m) => (
                  <div key={m.id} className="wp-message">
                    {/* Tên user có thể click */}
                    <span
                      className="username"
                      onClick={() =>
                        setActionUserId((prev) =>
                          prev === m.userId ? null : m.userId
                        )
                      }
                    >
                      {m.displayName}
                    </span>
                    : {m.content}

                    {/* Menu Ban/Unban chỉ hiện khi admin, không phải chính mình, và đang chọn đúng user */}
                    {isAdmin &&
                      m.userId !== userId &&
                      actionUserId === m.userId && (
                        <div className="user-action-menu">
                          <button
                            className="wp-btn wp-btn--warn"
                            onClick={async () => {
                              try {
                                await connRef.current.invoke(
                                  "BanUser",
                                  m.userId,
                                  "Chat bậy",
                                  null
                                );
                                showToast(`Đã ban ${m.displayName}`);
                              } catch (e) {
                                showToast(e.message);
                              }
                            }}
                          >
                            Ban
                          </button>
                          <button
                            className="wp-btn wp-btn--primary"
                            onClick={async () => {
                              try {
                                await connRef.current.invoke(
                                  "UnbanUser",
                                  m.userId
                                );
                                showToast(`Đã unban ${m.displayName}`);
                              } catch (e) {
                                showToast(e.message);
                              }
                            }}
                          >
                            Unban
                          </button>
                        </div>
                      )}
                  </div>
                ))}
            </div>

            {/* Input + Emoji + Send */}
            <div className="wp-chat-input-row">
              <div className="wp-input-wrapper">
                <input
                  id="chatMessageInput"
                  name="chatMessage"
                  className="wp-chat-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Nhập tin nhắn..."
                />
                <button
                  className="wp-emoji-btn"
                  onClick={() => setShowEmojiPicker((v) => !v)}
                  title="Chèn emoji"
                >
                  😊
                </button>
                {showEmojiPicker && (
                  <div className="wp-emoji-picker">
                    <EmojiPicker onEmojiClick={onEmojiClick} />
                  </div>
                )}
              </div>
              <button className="wp-send-btn" onClick={sendMsg}>
                Gửi
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      <Toast message={toast.message} visible={toast.visible} />
    </>
  );
}
