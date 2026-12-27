/**
 * Microphone helper for speech and breath games.
 *
 * Audio is analysed on the device only (loudness meter). A short recording is
 * kept in memory so the child can hear themselves, and is never stored or sent.
 * When a microphone is not available or not allowed, games fall back to buttons.
 */

export interface MicSession {
  /** 0..1 loudness, smoothed. */
  level: () => number;
  /** Stops listening; resolves with a playable recording URL when one was made. */
  stop: () => Promise<string | null>;
}

let denied = false;
let stream: MediaStream | null = null;
let ctx: AudioContext | null = null;

export const micSupported = () =>
  !denied && typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof window !== "undefined" && !!(window.AudioContext || (window as any).webkitAudioContext);

async function getStream(): Promise<MediaStream | null> {
  if (stream && stream.getAudioTracks().some((t) => t.readyState === "live")) return stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } });
    return stream;
  } catch {
    denied = true;
    return null;
  }
}

/** Starts listening. Returns null when the microphone cannot be used. */
export async function startMic(opts: { record?: boolean } = {}): Promise<MicSession | null> {
  if (!micSupported()) return null;
  const s = await getStream();
  if (!s) return null;
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") await ctx.resume().catch(() => undefined);
  const source = ctx.createMediaStreamSource(s);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  source.connect(analyser);
  const data = new Float32Array(analyser.fftSize);
  let smooth = 0;

  let recorder: MediaRecorder | null = null;
  const chunks: Blob[] = [];
  if (opts.record && typeof MediaRecorder !== "undefined") {
    try {
      recorder = new MediaRecorder(s);
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      recorder.start();
    } catch {
      recorder = null;
    }
  }

  return {
    level: () => {
      analyser.getFloatTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
      const rms = Math.sqrt(sum / data.length);
      // Map a typical speaking range (~0.01..0.2 RMS) onto 0..1.
      const lvl = Math.max(0, Math.min(1, (rms - 0.012) / 0.16));
      smooth = smooth * 0.6 + lvl * 0.4;
      return smooth;
    },
    stop: () =>
      new Promise((resolve) => {
        try { source.disconnect(); } catch { /* ignore */ }
        if (!recorder || recorder.state === "inactive") return resolve(null);
        // Never wait forever: some WebViews do not fire "stop" reliably.
        const guard = window.setTimeout(() => resolve(null), 1200);
        recorder.onstop = () => {
          window.clearTimeout(guard);
          resolve(chunks.length ? URL.createObjectURL(new Blob(chunks, { type: recorder!.mimeType || "audio/webm" })) : null);
        };
        try { recorder.stop(); } catch { window.clearTimeout(guard); resolve(null); }
      }),
  };
}

/** Releases the microphone (e.g. when leaving a game). */
export function releaseMic() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
}
