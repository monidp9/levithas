import { useCallback, useEffect, useRef, useState } from "react";
import { WHISTLE_FFT_SIZE, WHISTLE_FLOOR_DB } from "../config";
import { advanceHold, EMPTY_HOLD, heldMs, levelDb, whistleTone, type HoldState } from "../lib/whistle";

/**
 * idle: not started. asking: waiting for permission. listening: measuring.
 * interrupted: was listening, then stopped because the page was hidden.
 */
export type MicStatus = "idle" | "asking" | "listening" | "interrupted" | "denied" | "unsupported";

export type MicReading = { db: number; tone: number | null; heldMs: number; bestMs: number };

const SILENT: MicReading = { db: WHISTLE_FLOOR_DB, tone: null, heldMs: 0, bestMs: 0 };

type Running = { stream: MediaStream; context: AudioContext; frame: number };

/**
 * The microphone as a whistle meter. Nothing is recorded or kept: each frame is measured on the
 * device and dropped. The browser's call processing (echo cancelling, noise suppression, automatic
 * gain) is asked to stay off, since it would flatten a whistle. The mic opens only on start(), from
 * a tap, and closes on stop(), on unmount and when the page is hidden.
 */
export function useMicMeter(): {
  status: MicStatus;
  reading: MicReading;
  start: () => void;
  stop: () => void;
  reset: () => void;
} {
  const [status, setStatus] = useState<MicStatus>("idle");
  const [reading, setReading] = useState<MicReading>(SILENT);
  const running = useRef<Running | null>(null);
  const hold = useRef<HoldState>(EMPTY_HOLD);
  // Bumped on every start and stop, so a permission answer that arrives late is ignored.
  const session = useRef(0);

  const release = useCallback(() => {
    session.current += 1;
    const r = running.current;
    running.current = null;
    if (!r) return;
    cancelAnimationFrame(r.frame);
    r.stream.getTracks().forEach((track) => track.stop());
    void r.context.close().catch(() => undefined);
  }, []);

  const stop = useCallback(() => {
    release();
    setStatus("idle");
  }, [release]);

  const reset = useCallback(() => {
    hold.current = EMPTY_HOLD;
    setReading(SILENT);
  }, []);

  const start = useCallback(() => {
    if (running.current) return;
    const Context = typeof window === "undefined" ? undefined : window.AudioContext;
    if (!navigator.mediaDevices?.getUserMedia || !Context) {
      setStatus("unsupported");
      return;
    }
    release();
    const id = session.current;
    // Created inside the tap, so Safari lets it play.
    const context = new Context();
    setStatus("asking");
    navigator.mediaDevices
      .getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .then((stream) => {
        if (id !== session.current) {
          stream.getTracks().forEach((track) => track.stop());
          void context.close().catch(() => undefined);
          return;
        }
        void context.resume().catch(() => undefined);
        const analyser = context.createAnalyser();
        analyser.fftSize = WHISTLE_FFT_SIZE;
        analyser.smoothingTimeConstant = 0.2;
        context.createMediaStreamSource(stream).connect(analyser);
        const samples = new Float32Array(analyser.fftSize);
        const spectrum = new Float32Array(analyser.frequencyBinCount);

        const tick = () => {
          const r = running.current;
          if (!r) return;
          analyser.getFloatTimeDomainData(samples);
          analyser.getFloatFrequencyData(spectrum);
          const db = levelDb(samples);
          const tone = whistleTone(spectrum, context.sampleRate, analyser.fftSize);
          hold.current = advanceHold(hold.current, { at: Date.now(), db, tone });
          setReading({ db, tone, heldMs: heldMs(hold.current), bestMs: hold.current.bestMs });
          r.frame = requestAnimationFrame(tick);
        };
        running.current = { stream, context, frame: requestAnimationFrame(tick) };
        setStatus("listening");
      })
      .catch((error: unknown) => {
        void context.close().catch(() => undefined);
        if (id !== session.current) return;
        const name = error instanceof DOMException ? error.name : "";
        setStatus(name === "NotAllowedError" || name === "SecurityError" ? "denied" : "unsupported");
      });
  }, [release]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden" && running.current) {
        release();
        setStatus("interrupted");
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      release();
    };
  }, [release]);

  return { status, reading, start, stop, reset };
}
