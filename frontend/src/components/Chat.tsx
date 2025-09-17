// src/components/Chat.tsx
import React, { useState, useRef } from "react";

export default function Chat() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const askAI = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer("");
    try {
      const res = await fetch("http://127.0.0.1:5000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();

      // text
      setAnswer(data.answer);

      // IMPORTANT: data.audio is already base64 – do NOT call btoa()
      const src = `data:audio/mpeg;base64,${data.audio}`;
      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.addEventListener("ended", () => setSpeaking(false));
        audioRef.current.addEventListener("pause", () => setSpeaking(false));
        audioRef.current.addEventListener("play", () => setSpeaking(true));
      }
      audioRef.current.src = src;
      await audioRef.current.play();
    } catch (e) {
      console.error(e);
      setAnswer("Sorry, something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") askAI();
  };

  return (
    <div className="page">
      <div className="card">
        <div className="header">
          <SpeakingAvatar speaking={speaking} />
          <div>
            <h1 className="title">Personal AI Avatar</h1>
            <p className="subtitle">Ask about the marketplace & escrow flow.</p>
          </div>
        </div>

        <div className="askRow">
          <input
            className="input"
            placeholder="Ask a question…"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <button className="btn" onClick={askAI} disabled={loading}>
            {loading ? "Thinking…" : "Ask"}
          </button>
        </div>

        <div className="answerWrap">
          {answer ? (
            <p className="answer">{answer}</p>
          ) : (
            <p className="placeholder">Your answer will appear here.</p>
          )}
        </div>

        {audioRef.current && (
          <div className="controls">
            <button
              className="ghostBtn"
              onClick={() => audioRef.current?.play()}
            >
              ▶️ Play
            </button>
            <button
              className="ghostBtn"
              onClick={() => audioRef.current?.pause()}
            >
              ⏸ Pause
            </button>
            <button
              className="ghostBtn"
              onClick={() => {
                if (audioRef.current) {
                  audioRef.current.currentTime = 0;
                  audioRef.current.pause();
                }
              }}
            >
              ⏹ Stop
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function SpeakingAvatar({ speaking }: { speaking: boolean }) {
  return (
    <div className={`avatar ${speaking ? "speaking" : ""}`}>
      <div className="face">
        <div className="eye left" />
        <div className="eye right" />
        <div className={`mouth ${speaking ? "open" : ""}`} />
      </div>

      {/* equalizer bars */}
      <div className="eq">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
