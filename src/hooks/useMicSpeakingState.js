import { useEffect, useRef, useState } from "react";

/**
 * Locally detects microphone activity. This observes a MediaStream only; it
 * neither records nor transmits audio.
 */
export default function useMicSpeakingState(
  mediaStream,
  { threshold = 18, requiredChecks = 3, pollInterval = 100 } = {},
) {
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const aboveThresholdChecksRef = useRef(0);
  const belowThresholdChecksRef = useRef(0);

  useEffect(() => {
    if (!mediaStream?.getAudioTracks().length) {
      setIsUserSpeaking(false);
      return undefined;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return undefined;

    const audioContext = new AudioContextClass();
    const source = audioContext.createMediaStreamSource(mediaStream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.65;
    source.connect(analyser);

    const frequencyData = new Uint8Array(analyser.frequencyBinCount);
    // A context made by an effect can be suspended until the browser allows it.
    audioContext.resume().catch(() => {});

    const checkMicrophoneLevel = () => {
      analyser.getByteFrequencyData(frequencyData);
      let total = 0;
      for (let index = 0; index < frequencyData.length; index += 1) {
        total += frequencyData[index];
      }
      const averageVolume = total / frequencyData.length;

      if (averageVolume >= threshold) {
        aboveThresholdChecksRef.current += 1;
        belowThresholdChecksRef.current = 0;
        if (aboveThresholdChecksRef.current >= requiredChecks) setIsUserSpeaking(true);
      } else {
        belowThresholdChecksRef.current += 1;
        aboveThresholdChecksRef.current = 0;
        if (belowThresholdChecksRef.current >= requiredChecks) setIsUserSpeaking(false);
      }
    };

    const intervalId = window.setInterval(checkMicrophoneLevel, pollInterval);
    return () => {
      window.clearInterval(intervalId);
      aboveThresholdChecksRef.current = 0;
      belowThresholdChecksRef.current = 0;
      source.disconnect();
      analyser.disconnect();
      audioContext.close().catch(() => {});
    };
  }, [mediaStream, threshold, requiredChecks, pollInterval]);

  return isUserSpeaking;
}
