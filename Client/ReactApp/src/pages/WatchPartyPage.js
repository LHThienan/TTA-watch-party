import React, { useState, useContext, useRef, useEffect } from "react";
import { AuthContext } from "../contexts/AuthContext";
import EmojiPicker from "emoji-picker-react";
import * as signalR from "@microsoft/signalr";
import { useClickAway } from "react-use";
import "../style/css/watchparty.css";
import Toast from "../components/common/Toast";
import sampleVideo from "../assets/sample.mp4";

function MessageItem({
  m,
  isAdmin,
  userId,
  actionMsgId,
  setActionMsgId,
  connRef,
  showToast,
}) {
  const menuRef = useRef(null);
  useClickAway(menuRef, () => setActionMsgId(null));

  const handleBan = async () => {
    try {
      await connRef.current?.invoke("BanUser", m.userId, "Chat bậy", null);
      showToast(`Đã ban ${m.displayName}`);
      setActionMsgId(null);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleUnban = async () => {
    try {
      await connRef.current?.invoke("UnbanUser", m.userId);
      showToast(`Đã unban ${m.displayName}`);
      setActionMsgId(null);
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <div key={m.id} className="wp-message">
      <span
        className="username"
        onClick={() => setActionMsgId(actionMsgId === m.id ? null : m.id)}
      >
        {m.displayName}
      </span>
      : {m.content}
      {isAdmin && m.userId !== userId && actionMsgId === m.id && (
        <div ref={menuRef} className="user-action-menu">
          <button className="wp-btn wp-btn--warn" onClick={handleBan}>
            Ban
          </button>
          <button className="wp-btn wp-btn--primary" onClick={handleUnban}>
            Unban
          </button>
        </div>
      )}
    </div>
  );
}

export default function WatchPartyPage() {
  const { token, userId, isAdmin } = useContext(AuthContext);

  const [toast, setToast] = useState({ message: "", visible: false });
  const showToast = (msg) => {
    setToast({ message: msg, visible: true });
    setTimeout(() => setToast({ message: "", visible: false }), 2500);
  };

  const [movieIdInput, setMovieIdInput] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [joined, setJoined] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [actionMsgId, setActionMsgId] = useState(null);

  const videoRef = useRef(null);
  const connRef = useRef(null);
  const baseUrl = (process.env.REACT_APP_API_URL || "").replace(/\/+$/g, "");

  const stopConnection = async () => {
    try {
      if (connRef.current) await connRef.current.stop();
    } catch {}
    connRef.current = null;
  };

  // 🔥 Tạo hoặc tham gia phòng
  const setupParty = async () => {
    try {
      if (!movieIdInput.trim() && !roomCode.trim()) {
        showToast("Vui lòng nhập Movie ID hoặc Room Code");
        return;
      }

      const creating = !roomCode.trim();
      let code = roomCode.trim();

      if (creating) {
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

      const conn = new signalR.HubConnectionBuilder()
        .withUrl(`${baseUrl}/watchpartyHub`, {
          accessTokenFactory: () => token,
        })
        .withAutomaticReconnect()
        .build();

      // 🎯 Sự kiện từ server
      conn.on("RoomClosed", async (msg) => {
        showToast(msg || "Phòng đã đóng");
        await stopConnection();
        setTimeout(() => (window.location.href = "/watchparty"), 600);
      });

      conn.on("ReceiveMessage", (msg) => setMsgs((ms) => [...ms, msg]));

      // Play/Pause/Seek đồng bộ
      conn.on("Play", async (pos) => {
        const v = videoRef.current;
        if (!v) return;
        if (pos != null) v.currentTime = pos;
        try {
          v.muted = true;
          await v.play();
        } catch {
          await v.play().catch(() => {});
        }
      });

      conn.on("Pause", (pos) => {
        const v = videoRef.current;
        if (!v) return;
        if (pos != null) v.currentTime = pos;
        v.pause();
      });

      conn.on("Seek", (pos) => {
        const v = videoRef.current;
        if (!v) return;
        v.currentTime = pos;
      });

      await conn.start();
      const joinInfo = await conn.invoke("Join", code);
      const hostFlag = joinInfo?.IsHost ?? joinInfo?.isHost ?? creating;

      connRef.current = conn;
      setIsHost(!!hostFlag);
      setJoined(true);

      // Đồng bộ khi mới vào → **fix drift cho member**
      if (videoRef.current && joinInfo) {
        const v = videoRef.current;
        const pos = joinInfo.currentTime || 0;
        v.currentTime = pos;

        if (joinInfo.isPlaying) {
          try {
            v.muted = true;
            await v.play();
          } catch {
            v.play().catch(() => {});
          }
        } else {
          v.pause();
        }
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || "Lỗi không xác định");
    }
  };

  // Rời phòng
  const leaveRoom = async () => {
    try {
      await connRef.current?.invoke("Leave");
    } catch {}
    await stopConnection();
    window.location.href = "/watchparty";
  };

  // Host đóng phòng
  const closeRoom = async () => {
    if (!roomCode) return;
    try {
      await connRef.current?.invoke("CloseRoom", roomCode);
    } catch (err) {
      showToast(err?.message || "Không thể đóng phòng");
      return;
    }
    await stopConnection();
    window.location.href = "/watchparty";
  };

  // Gửi chat
  const sendMsg = async () => {
    const text = (input || "").trim();
    if (!text) return;
    try {
      await connRef.current?.invoke("Send", roomCode, text);
      setInput("");
    } catch (err) {
      showToast(err.message || "Gửi tin nhắn thất bại");
    }
  };

  // Host điều khiển video
  const doPlay = () =>
    videoRef.current &&
    connRef.current?.invoke("Play", roomCode, videoRef.current.currentTime);

  const doPause = () =>
    videoRef.current &&
    connRef.current?.invoke("Pause", roomCode, videoRef.current.currentTime);

  const doSeek = () => {
    const t = parseFloat(prompt("Đi đến giây:"));
    if (!isNaN(t)) connRef.current?.invoke("Seek", roomCode, t);
  };

  const onEmojiClick = (emojiData) =>
    setInput((prev) => prev + (emojiData?.emoji || ""));

  // Cleanup
  useEffect(() => {
    return () => stopConnection();
  }, []);

  // Đồng bộ trạng thái video
  useEffect(() => {
    if (!joined || !videoRef.current) return;

    const video = videoRef.current;

    if (isHost) {
      // Host gửi trạng thái mỗi 5s
      const timer = setInterval(() => {
        connRef.current?.invoke(
          "SyncState",
          roomCode,
          video.currentTime,
          !video.paused
        );
      }, 5000);
      return () => clearInterval(timer);
    } else {
      // Member nhận trạng thái
      const syncHandler = async (state) => {
        if (!state) return;

        let pos = state.currentTime || 0;
        if (state.isPlaying && state.lastUpdate) {
          const offset =
            (Date.now() - new Date(state.lastUpdate).getTime()) / 1000;
          pos += offset;
        }

        const drift = Math.abs(video.currentTime - pos);

        // Chỉ set currentTime khi drift > 1.5s
        if (drift > 1.5) {
          video.currentTime = pos;
        }

        // Chỉ play/pause khi trạng thái khác hiện tại
        if (state.isPlaying && video.paused) {
          await video.play().catch(() => {});
        } else if (!state.isPlaying && !video.paused) {
          video.pause();
        }
      };

      connRef.current?.on("SyncState", syncHandler);

      return () => {
        connRef.current?.off("SyncState", syncHandler);
      };
    }
  }, [joined, isHost, roomCode]);

  // === UI ===
  if (!joined) {
    return (
      <div className="wp-setup">
        <h2 className="wp-setup__title">Watch Party</h2>
        <form
          className="wp-setup-form"
          onSubmit={(e) => {
            e.preventDefault();
            setupParty();
          }}
        >
          <input
            id="movieIdInput"
            className="wp-setup-form__input"
            placeholder="Movie ID"
            value={movieIdInput}
            onChange={(e) => setMovieIdInput(e.target.value)}
          />
          <input
            id="roomCodeInput"
            className="wp-setup-form__input"
            placeholder="Room Code"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
          />
          <button type="submit" className="wp-setup-form__btn">
            {roomCode ? "Join Party" : "New Party"}
          </button>
        </form>
        <Toast message={toast.message} visible={toast.visible} />
      </div>
    );
  }

  return (
    <>
      <div className="wp-container">
        <header className="wp-header">
          <span className="wp-room-code">
            Room: <code>{roomCode}</code>
          </span>
          <button
            className="wp-close-btn"
            onClick={isHost ? closeRoom : leaveRoom}
            title={isHost ? "Đóng phòng" : "Rời phòng"}
          >
            ❌
          </button>
        </header>

        <div className="wp-content">
          {/* Video */}
          <div className="wp-video-area">
            <video
              ref={videoRef}
              controls={isHost}
              src={sampleVideo}
              className="wp-video-player"
              playsInline
              preload="auto"
            />
            {isHost && (
              <div className="wp-controls">
                <button className="wp-btn" onClick={doPlay}>
                  Play
                </button>
                <button className="wp-btn" onClick={doPause}>
                  Pause
                </button>
                <button className="wp-btn" onClick={doSeek}>
                  Seek
                </button>
              </div>
            )}
          </div>

          {/* Chat */}
          <div className="wp-chat-area">
            <h3 className="chat-title">Chat</h3>
            <div className="wp-messages">
              {msgs.map((m) => (
                <MessageItem
                  key={m.id}
                  m={m}
                  isAdmin={isAdmin}
                  userId={userId}
                  actionMsgId={actionMsgId}
                  setActionMsgId={setActionMsgId}
                  connRef={connRef}
                  showToast={showToast}
                />
              ))}
            </div>

            <div className="wp-chat-input-row">
              <div className="wp-input-wrapper">
                <input
                  id="chatMessageInput"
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
      <Toast message={toast.message} visible={toast.visible} />
    </>
  );
}
