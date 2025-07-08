import React, { useState, useContext, useRef } from "react";
import { AuthContext } from "../contexts/AuthContext";
import * as signalR from "@microsoft/signalr";

import "../style/css/watchparty.css";

export default function WatchPartyPage() {
  const { token } = useContext(AuthContext);
  const [movieIdInput, setMovieIdInput] = useState("");
  const [partyId, setPartyId] = useState("");
  const [joined, setJoined] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const videoRef = useRef(null);
  const connRef = useRef(null);

  // Base URL từ .env (proxy hoặc URL trực tiếp)
  const baseUrl = (process.env.REACT_APP_API_URL || "").replace(/\/+$/g, "");

  // Hàm tạo/join và kết nối SignalR
  const setupParty = async () => {
    try {
      if (!movieIdInput.trim()) {
        alert("Vui lòng nhập Movie ID");
        return;
      }
      let id = partyId.trim();
      if (!id) {
        // Tạo mới party
        const res = await fetch(`${baseUrl}/api/watchparty`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ MovieId: movieIdInput.trim() })
        });
        if (!res.ok) throw new Error(`Tạo party thất bại (${res.status})`);
        const data = await res.json();
        id = data.id;
        setPartyId(id);
      }
      // Join party
      const joinRes = await fetch(`${baseUrl}/api/watchparty/${id}/join`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!joinRes.ok) throw new Error(`Join party thất bại (${joinRes.status})`);

      // Kết nối SignalR hub
      const conn = new signalR.HubConnectionBuilder()
        .withUrl(`${baseUrl}/watchpartyHub`, { accessTokenFactory: () => token })
        .withAutomaticReconnect()
        .build();

      conn.on("ReceiveMessage", (msg) => setMsgs((prev) => [...prev, `${msg.userId}: ${msg.content}`]));
      conn.on("Play", () => videoRef.current?.play());
      conn.on("Pause", () => videoRef.current?.pause());
      conn.on("Seek", (pos) => {
        if (videoRef.current) videoRef.current.currentTime = pos;
      });

      await conn.start();
      await conn.invoke("Join", id);
      setJoined(true);
      connRef.current = conn;
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const sendMsg = () => {
    if (input.trim() && connRef.current) {
      connRef.current.invoke("Send", partyId, input.trim());
      setInput("");
    }
  };

  const doPlay = () => connRef.current?.invoke("Play", partyId);
  const doPause = () => connRef.current?.invoke("Pause", partyId);
  const doSeek = () => {
    const t = parseFloat(prompt("Go to second:"));
    if (!isNaN(t)) connRef.current?.invoke("Seek", partyId, t);
  };

  return (
    <div className="watch-party-page container">
      {!joined ? (
        <div className="setup-panel">
          <h2 className="title">Watch Party</h2>
          <input
            className="party-input"
            placeholder="Movie ID"
            value={movieIdInput}
            onChange={(e) => setMovieIdInput(e.target.value)}
          />
          <input
            className="party-input"
            placeholder="Party ID (tùy chọn)"
            value={partyId}
            onChange={(e) => setPartyId(e.target.value)}
          />
          <button className="btn primary" onClick={setupParty}>
            {partyId ? "Join Party" : "New Party"}
          </button>
        </div>
      ) : (
        <div className="party-panel">
          <div className="video-container">
            <video
              ref={videoRef}
              controls
              src="/sample.mp4"
              className="video-player"
            />
            <div className="controls">
              <button className="btn" onClick={doPlay}>Play</button>
              <button className="btn" onClick={doPause}>Pause</button>
              <button className="btn" onClick={doSeek}>Seek</button>
            </div>
          </div>
          <div className="chat-container">
            <h3 className="chat-title">Chat</h3>
            <div className="messages">
              {msgs.map((m, i) => (
                <div key={i} className="message">{m}</div>
              ))}
            </div>
            <div className="chat-input-row">
              <input
                className="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Nhập tin nhắn..."
              />
              <button className="btn" onClick={sendMsg}>Gửi</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
