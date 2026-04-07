'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mic, MicOff, Play, Square, Trash2, Download, Clock } from 'lucide-react';

interface Recording {
  id: string;
  blob: Blob;
  url: string;
  duration: number;
  timestamp: number;
}

export default function EVPRecorderPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [micAvailable, setMicAvailable] = useState<boolean | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [analyserData, setAnalyserData] = useState<number[]>(new Array(64).fill(0));

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef(0);
  const animFrameRef = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ audio: true })
      .then(() => setMicAvailable(true))
      .catch(() => setMicAvailable(false));
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      recordings.forEach(r => URL.revokeObjectURL(r.url));
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);
      analyserRef.current = analyser;
      audioContextRef.current = audioContext;

      const mediaRecorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const duration = (Date.now() - startTimeRef.current) / 1000;
        setRecordings((prev) => [
          { id: crypto.randomUUID(), blob, url, duration, timestamp: Date.now() },
          ...prev,
        ]);
        stream.getTracks().forEach((t) => t.stop());
        audioContext.close();
      };

      mediaRecorder.start(100);
      mediaRecorderRef.current = mediaRecorder;
      startTimeRef.current = Date.now();
      setIsRecording(true);
      setElapsed(0);

      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);

      // Visualize
      const draw = () => {
        if (!analyserRef.current) return;
        const data = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(data);
        setAnalyserData(Array.from(data));
        animFrameRef.current = requestAnimationFrame(draw);
      };
      draw();
    } catch {
      setMicAvailable(false);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setIsRecording(false);
    setAnalyserData(new Array(64).fill(0));
  }, []);

  const playRecording = useCallback((rec: Recording) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(rec.url);
    audio.onended = () => setPlayingId(null);
    audio.play();
    audioRef.current = audio;
    setPlayingId(rec.id);
  }, []);

  const deleteRecording = useCallback((id: string) => {
    setRecordings((prev) => {
      const rec = prev.find((r) => r.id === id);
      if (rec) URL.revokeObjectURL(rec.url);
      return prev.filter((r) => r.id !== id);
    });
  }, []);

  const downloadRecording = useCallback((rec: Recording) => {
    const a = document.createElement('a');
    a.href = rec.url;
    a.download = `evp-${new Date(rec.timestamp).toISOString().replace(/[:.]/g, '-')}.webm`;
    a.click();
  }, []);

  const formatElapsed = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-100">
      <header className="border-b border-[#1e1e21] bg-[#0a0a0b]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/app/" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <div className="flex items-center gap-2">
            <Mic className="h-4 w-4 text-amber-500" />
            <span className="font-[family-name:var(--font-display)] text-sm font-bold">EVP Recorder</span>
          </div>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
        {micAvailable === false && (
          <div className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3">
            <MicOff className="h-4 w-4 shrink-0 text-red-400" />
            <p className="text-sm text-red-300">Microphone access denied or unavailable. Please allow microphone access to use the EVP recorder.</p>
          </div>
        )}

        {/* Recorder */}
        <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6 sm:p-8">
          {/* Waveform */}
          <div className="mb-6 flex h-32 items-end justify-center gap-[2px] overflow-hidden rounded-2xl border border-[#1e1e21] bg-[#0d0d0f] px-4 sm:h-40">
            {analyserData.map((value, i) => {
              const height = Math.max(2, (value / 255) * 100);
              const barColor = value > 200 ? 'bg-red-500' : value > 120 ? 'bg-amber-500' : 'bg-teal-500';
              return (
                <div
                  key={i}
                  className={`w-1.5 rounded-t-sm transition-all duration-75 ${barColor} ${isRecording ? 'opacity-90' : 'opacity-30'}`}
                  style={{ height: `${height}%` }}
                />
              );
            })}
          </div>

          {/* Timer */}
          <div className="mb-6 text-center">
            <span className={`font-[family-name:var(--font-mono)] text-4xl font-bold ${isRecording ? 'text-red-400' : 'text-zinc-400'}`}>
              {formatElapsed(elapsed)}
            </span>
            {isRecording && (
              <div className="mt-2 flex items-center justify-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                <span className="text-xs uppercase tracking-[0.2em] text-red-400">Recording</span>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex justify-center">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={micAvailable === false}
              className={`inline-flex h-16 w-16 items-center justify-center rounded-full transition-all ${
                isRecording
                  ? 'bg-red-500 text-white hover:bg-red-400'
                  : 'bg-teal-500 text-[#0a0a0b] hover:bg-teal-400'
              } disabled:opacity-30 disabled:cursor-not-allowed`}
            >
              {isRecording ? <Square className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Recordings list */}
        <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6">
          <div className="mb-4">
            <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">Captures</p>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
              Recordings ({recordings.length})
            </h2>
          </div>
          {recordings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#1e1e21] bg-[#0d0d0f] px-5 py-8 text-center">
              <p className="font-medium text-zinc-300">No recordings yet</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">Hit the record button to capture audio. Recordings are stored locally in this session.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recordings.map((rec) => (
                <div key={rec.id} className="flex items-center gap-4 rounded-2xl border border-[#1e1e21] bg-[#0d0d0f] p-4">
                  <button
                    onClick={() => playRecording(rec)}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      playingId === rec.id ? 'bg-amber-500/10 text-amber-500' : 'bg-teal-500/10 text-teal-500'
                    }`}
                  >
                    <Play className="h-4 w-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3 text-zinc-500" />
                      <span className="font-[family-name:var(--font-mono)] text-xs text-zinc-400">
                        {new Date(rec.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-500">{rec.duration.toFixed(1)}s</span>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => downloadRecording(rec)} className="rounded-lg p-2 text-zinc-500 hover:bg-[#18181b] hover:text-zinc-300">
                      <Download className="h-4 w-4" />
                    </button>
                    <button onClick={() => deleteRecording(rec.id)} className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
