import { useCallback, useEffect, useRef, useState } from 'react';

export interface RecordedAudioResult {
  base64: string;
  mimeType: string;
  durationMs: number;
}

function selectSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') {
    return 'audio/webm';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca data audio.'));
    reader.readAsDataURL(blob);
  });
}

export function useVoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [audioLevels, setAudioLevels] = useState<number[]>([0.25, 0.4, 0.3, 0.55, 0.35, 0.45, 0.25]);
  const [recorderError, setRecorderError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);
  const timerIntervalRef = useRef<number | null>(null);
  const analyserRafRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const cancelledRef = useRef<boolean>(false);
  const resolveStopRef = useRef<((value: RecordedAudioResult | null) => void) | null>(null);

  const cleanupResources = useCallback(() => {
    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (analyserRafRef.current !== null) {
      window.cancelAnimationFrame(analyserRafRef.current);
      analyserRafRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
    setIsRecording(false);
    setDurationSeconds(0);
  }, []);

  useEffect(() => {
    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  const startRecording = useCallback(async () => {
    setRecorderError(null);
    cancelledRef.current = false;

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      const msg = 'Browser ini tidak mendukung rekaman mikrofon. Gunakan input teks atau tombol Demo.';
      setRecorderError(msg);
      throw new Error(msg);
    }

    if (typeof MediaRecorder === 'undefined') {
      const msg = 'MediaRecorder tidak tersedia di browser ini. Gunakan input teks atau tombol Demo.';
      setRecorderError(msg);
      throw new Error(msg);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const preferredMime = selectSupportedMimeType();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const wasCancelled = cancelledRef.current;
        const durationMs = Math.max(0, Date.now() - startTimeRef.current);
        const mime = recorder.mimeType || preferredMime || 'audio/webm';
        const chunks = [...chunksRef.current];
        chunksRef.current = [];

        const resolver = resolveStopRef.current;
        resolveStopRef.current = null;
        cleanupResources();

        if (wasCancelled || chunks.length === 0) {
          resolver?.(null);
          return;
        }

        try {
          const blob = new Blob(chunks, { type: mime });
          const base64 = await blobToBase64(blob);
          resolver?.({ base64, mimeType: mime, durationMs });
        } catch (err) {
          setRecorderError(err instanceof Error ? err.message : 'Gagal memproses rekaman audio.');
          resolver?.(null);
        }
      };

      // Live audio level meter using Web Audio AnalyserNode
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const audioCtx = new AudioCtx();
          audioContextRef.current = audioCtx;
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const updateLevels = () => {
            analyser.getByteFrequencyData(dataArray);
            const bars = [2, 4, 6, 8, 10, 12, 14].map((idx) => {
              const raw = (dataArray[idx] ?? 0) / 255;
              return Math.max(0.2, Math.min(1, raw * 1.45 + 0.18));
            });
            setAudioLevels(bars);
            analyserRafRef.current = window.requestAnimationFrame(updateLevels);
          };
          analyserRafRef.current = window.requestAnimationFrame(updateLevels);
        }
      } catch {
        // Fallback waveform animation still runs smoothly via CSS
      }

      startTimeRef.current = Date.now();
      setDurationSeconds(0);
      setIsRecording(true);
      recorder.start(250);

      timerIntervalRef.current = window.setInterval(() => {
        setDurationSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 250);
    } catch (err) {
      cleanupResources();
      const message =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Izin mikrofon ditolak. Aktifkan izin mikrofon atau gunakan input teks / tombol Demo.'
          : 'Tidak dapat mengakses mikrofon. Pastikan mikrofon tersedia atau gunakan input teks.';
      setRecorderError(message);
      throw new Error(message);
    }
  }, [cleanupResources]);

  const stopRecording = useCallback((): Promise<RecordedAudioResult | null> => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === 'inactive') {
        cleanupResources();
        resolve(null);
        return;
      }
      cancelledRef.current = false;
      resolveStopRef.current = resolve;
      recorder.stop();
    });
  }, [cleanupResources]);

  const cancelRecording = useCallback(() => {
    cancelledRef.current = true;
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      cleanupResources();
    }
  }, [cleanupResources]);

  return {
    isRecording,
    durationSeconds,
    audioLevels,
    recorderError,
    clearRecorderError: () => setRecorderError(null),
    startRecording,
    stopRecording,
    cancelRecording,
  };
}
