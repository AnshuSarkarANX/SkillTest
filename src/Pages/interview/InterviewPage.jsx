import React, { useEffect, useMemo, useRef, useState } from "react";
import useInterviewSocket from "../../apis/useInterviewSocket";
import toast from "react-hot-toast";
import { useParams } from "react-router";
import { LuMessageCircle, LuMic, LuMicOff, LuPhoneOff, LuX } from "react-icons/lu";
import useAgentSpeakingState from "../../hooks/useAgentSpeakingState";
import useMicSpeakingState from "../../hooks/useMicSpeakingState";

const InterviewPage = () => {
  const {
    connect,
    endInterview,
    toggleMute,
    isMicMuted,
    connected,
    transcript,
    audioContextRef,
    queueTimeRef,
    micStream,
  } = useInterviewSocket();
  const { sessionId } = useParams();
  const hasConnected = useRef(false);
  const transcriptEndRef = useRef(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const isAgentSpeaking = useAgentSpeakingState(audioContextRef, queueTimeRef);
  const isUserSpeaking = useMicSpeakingState(micStream);
  const groupedTranscript = useMemo(() => groupTranscript(transcript), [transcript]);

  useEffect(() => {
    if (sessionId && !hasConnected.current) {
      hasConnected.current = true;
      connect(sessionId);
    }
  }, [sessionId]);

  useEffect(() => {
    if (connected) toast.success("Connected to interview socket");
  }, [connected]);

  useEffect(() => {
    if (isChatOpen) transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [groupedTranscript, isChatOpen]);

  return (
    <div className="interview-page">
      <header className="interview-header">
        <h1 className="text-lg font-semibold">Interview session</h1>
        <span className={connected ? "text-green-600" : "text-red-600"}>
          {connected ? "Connected" : "Connecting..."}
        </span>
      </header>

      <main className="interview-stage" aria-label="Interview participants">
        <section className="participant-stack">
          <ParticipantTile name="Interview Agent" subtitle="AI interviewer" initials="AI" isSpeaking={isAgentSpeaking} />
          <ParticipantTile name="You" subtitle={isMicMuted ? "Microphone muted" : "Candidate"} initials="YO" isSpeaking={isUserSpeaking && !isMicMuted} />
        </section>

        <section className="call-controls" aria-label="Call controls">
          <ControlButton label="Chat" onClick={() => setIsChatOpen((open) => !open)} active={isChatOpen}>
            <LuMessageCircle />
          </ControlButton>
          <ControlButton label={isMicMuted ? "Unmute" : "Mute"} onClick={toggleMute} active={isMicMuted}>
            {isMicMuted ? <LuMicOff /> : <LuMic />}
          </ControlButton>
          <ControlButton label="End call" onClick={endInterview} variant="end-call">
            <LuPhoneOff />
          </ControlButton>
        </section>
      </main>

      {isChatOpen && (
        <aside className="transcript-drawer" aria-label="Interview chat">
          <div className="transcript-drawer-header">
            <div>
              <h2>Chat</h2>
              <p>Live transcription</p>
            </div>
            <button className="drawer-close" onClick={() => setIsChatOpen(false)} aria-label="Close chat">
              <LuX />
            </button>
          </div>
          <div className="transcript-list" aria-live="polite">
            {groupedTranscript.length === 0 ? (
              <p className="empty-transcript">The conversation will appear here.</p>
            ) : groupedTranscript.map((entry, index) => (
              <article key={`${entry.role}-${index}`} className={`transcript-message ${entry.role === "user" ? "transcript-message-user" : ""}`}>
                <p className="transcript-role">{entry.role === "user" ? "You" : "Agent"}</p>
                <p>{entry.content}</p>
              </article>
            ))}
            <div ref={transcriptEndRef} />
          </div>
        </aside>
      )}
    </div>
  );
};

/** Google-Meet-style tile; its ring is driven solely by browser audio analysis. */
function ParticipantTile({ name, subtitle, initials, isSpeaking }) {
  return (
    <article
      className={`participant-tile ${isSpeaking ? "speaking-ring" : ""}`}
      aria-label={`${name}${isSpeaking ? " is speaking" : ""}`}
    >
      <div className="participant-avatar" aria-hidden="true">{initials}</div>
      <div>
        <p className="font-semibold text-slate-800">{name}</p>
        <p className="text-sm text-slate-500">{isSpeaking ? "Speaking" : subtitle}</p>
      </div>
    </article>
  );
}

function ControlButton({ label, onClick, active = false, variant = "default", children }) {
  return (
    <button
      className={`call-control-button ${active ? "call-control-active" : ""} ${variant === "end-call" ? "end-call-button" : ""}`}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      {children}
      <span>{label}</span>
    </button>
  );
}

/** Merge consecutive transcript pieces so streamed speech reads as one message. */
function groupTranscript(transcript) {
  return transcript.reduce((messages, entry) => {
    const content = entry?.content?.trim();
    if (!content) return messages;

    const role = entry.role === "user" ? "user" : "agent";
    const previous = messages.at(-1);
    if (previous?.role === role) {
      previous.content = `${previous.content} ${content}`;
    } else {
      messages.push({ role, content });
    }
    return messages;
  }, []);
}

export default InterviewPage;
