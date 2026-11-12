import { useCallback, useEffect, useRef, useState } from "react";
import { WHISTLE_FFT_SIZE, WHISTLE_FLOOR_DB } from "../config";
import {
  advanceEnd,
  advanceHold,
  EMPTY_END,
  EMPTY_HOLD,
  heldMs,
  levelDb,
  tryEnded,
  whistleTone,
  type EndState,
  type HoldState,
} from "../lib/whistle";

/**
 * idle: not started. asking: waiting for permission. listening: measuring.
 * interrupted: was listening, then stopped because the page was hidden.
 * The rest say why it could not start: permission refused, a page not on https (browsers hide the
 * microphone there), no microphone, a microphone held by another app, or a browser without Web Audio.
 */
export type MicStatus =
  | "idle"
  | "asking"
  | "listening"
  | "interrupted"
  | "denied"
  | "insecure"
  | "nomic"
  | "busy"
  | "unsupported";

/** True when the meter could not start at all. */
export function micFailed(status: MicStatus): boolean {
  return ["denied", "insecure", "nomic", "busy", "unsupported"].includes(status);
}

// Older Safari only has the prefixed name.
type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

function failure(error: unknown): MicStatus {
  const name = error instanceof DOMException || error instanceof Error ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") return "denied";
  if (name === "NotFoundError" || name === "DevicesNotFoundError") return "nomic";
  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") return "busy";
  return "unsupported";
}

/** Asks with call processing off; a browser that rejects those settings is asked again for plain audio. */
async function openMic(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name !== "OverconstrainedError" && name !== "TypeError") throw error;
    return navigator.mediaDevices.getUserMedia({ audio: true });
  }
}

/** The level now, the current and longest holds, and whether sound has come and gone again (the end of an Exam try). */
export type MicReading = { db: number; tone: number | null; heldMs: number; bestMs: number; ended: boolean };

const SILENT: MicReading = { db: WHISTLE_FLOOR_DB, tone: null, heldMs: 0, bestMs: 0, ended: false };

type Running = { stream: MediaStream; context: AudioContext; frame: number };

/**
 * The microphone as a whistle meter. Nothing is recorded or kept: each frame is measured on the
 * device and dropped. The browser's call processing (echo cancelling, noise suppression, automatic
 * gain) is asked to stay off, since it would flatten a whistle. The mic opens only on start(), from
 * a tap, and closes on stop(), on unmount and when the page is hidden.
 */
export function useMicMeter(thresholdDb: number): {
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
  const end = useRef<EndState>(EMPTY_END);
  const threshold = useRef(thresholdDb);
  threshold.current = thresholdDb;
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
    end.current = EMPTY_END;
    setReading(SILENT);
  }, []);

  const start = useCallback(() => {
    if (running.current) return;
    if (!window.isSecureContext) {
      setStatus("insecure");
      return;
    }
    const Context = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
    if (!navigator.mediaDevices?.getUserMedia || !Context) {
      setStatus("unsupported");
      return;
    }
    release();
    const id = session.current;
    let context: AudioContext;
    try {
      // Created inside the tap, so Safari lets it play.
      context = new Context();
    } catch {
      setStatus("unsupported");
      return;
    }
    setStatus("asking");
    openMic()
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
          const at = Date.now();
          hold.current = advanceHold(hold.current, { at, db, tone }, threshold.current);
          end.current = advanceEnd(end.current, { at, db });
          const ended = tryEnded(end.current, at);
          setReading({ db, tone, heldMs: heldMs(hold.current), bestMs: hold.current.bestMs, ended });
          r.frame = requestAnimationFrame(tick);
        };
        running.current = { stream, context, frame: requestAnimationFrame(tick) };
        setStatus("listening");
      })
      .catch((error: unknown) => {
        void context.close().catch(() => undefined);
        if (id !== session.current) return;
        setStatus(failure(error));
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
