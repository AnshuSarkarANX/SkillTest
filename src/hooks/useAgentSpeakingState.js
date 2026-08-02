import { useEffect, useRef, useState } from "react";

/**
 * Derives agent speech from the Web Audio playback schedule.
 * queueTimeRef is the end time of all AudioBufferSourceNodes queued so far.
 */
export default function useAgentSpeakingState(
  audioContextRef,
  queueTimeRef,
  { pollInterval = 150, gracePeriod = 200 } = {},
) {
  const [isAgentSpeaking, setIsAgentSpeaking] = useState(false);
  const quietSinceRef = useRef(null);

  useEffect(() => {
    const checkSpeakingState = () => {
      const audioContext = audioContextRef.current;

      if (!audioContext || audioContext.state === "closed") {
        quietSinceRef.current = null;
        setIsAgentSpeaking(false);
        return;
      }

      if (audioContext.currentTime < queueTimeRef.current) {
        // Audio is scheduled now or later, so the agent is speaking.
        quietSinceRef.current = null;
        setIsAgentSpeaking(true);
        return;
      }

      // Do not flicker off during a short gap between binary audio frames.
      if (quietSinceRef.current === null) quietSinceRef.current = performance.now();
      if (performance.now() - quietSinceRef.current >= gracePeriod) {
        setIsAgentSpeaking(false);
      }
    };

    checkSpeakingState();
    const intervalId = window.setInterval(checkSpeakingState, pollInterval);
    return () => window.clearInterval(intervalId);
  }, [audioContextRef, queueTimeRef, pollInterval, gracePeriod]);

  return isAgentSpeaking;
}
