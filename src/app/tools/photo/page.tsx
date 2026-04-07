'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Camera as CameraIcon, CameraOff, Download, Trash2, MapPin, Clock } from 'lucide-react';

interface CapturedPhoto {
  id: string;
  dataUrl: string;
  timestamp: number;
  location?: { lat: number; lng: number };
  note: string;
}

export default function PhotoEvidencePage() {
  const [cameraAvailable, setCameraAvailable] = useState<boolean | null>(null);
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [noteText, setNoteText] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsStreaming(true);
        setCameraAvailable(true);
      }
    } catch {
      setCameraAvailable(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    streamRef.current = null;
    setIsStreaming(false);
  }, []);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    // Add timestamp overlay
    const now = new Date();
    const text = now.toLocaleString();
    ctx.font = '20px monospace';
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    const metrics = ctx.measureText(text);
    ctx.fillRect(canvas.width - metrics.width - 24, canvas.height - 44, metrics.width + 16, 32);
    ctx.fillStyle = '#14b8a6';
    ctx.fillText(text, canvas.width - metrics.width - 16, canvas.height - 20);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

    // Try geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPhotos((prev) => [
            {
              id: crypto.randomUUID(),
              dataUrl,
              timestamp: Date.now(),
              location: { lat: pos.coords.latitude, lng: pos.coords.longitude },
              note: noteText,
            },
            ...prev,
          ]);
        },
        () => {
          setPhotos((prev) => [
            { id: crypto.randomUUID(), dataUrl, timestamp: Date.now(), note: noteText },
            ...prev,
          ]);
        },
        { timeout: 3000 }
      );
    } else {
      setPhotos((prev) => [
        { id: crypto.randomUUID(), dataUrl, timestamp: Date.now(), note: noteText },
        ...prev,
      ]);
    }
    setNoteText('');
  }, [noteText]);

  const downloadPhoto = useCallback((photo: CapturedPhoto) => {
    const a = document.createElement('a');
    a.href = photo.dataUrl;
    a.download = `evidence-${new Date(photo.timestamp).toISOString().replace(/[:.]/g, '-')}.jpg`;
    a.click();
  }, []);

  const deletePhoto = useCallback((id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-100">
      <header className="border-b border-[#1e1e21] bg-[#0a0a0b]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/app/" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <div className="flex items-center gap-2">
            <CameraIcon className="h-4 w-4 text-teal-500" />
            <span className="font-[family-name:var(--font-display)] text-sm font-bold">Photo Evidence</span>
          </div>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
        {cameraAvailable === false && (
          <div className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3">
            <CameraOff className="h-4 w-4 shrink-0 text-red-400" />
            <p className="text-sm text-red-300">Camera access denied or unavailable.</p>
          </div>
        )}

        {/* Viewfinder */}
        <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-4 sm:p-6">
          <div className="relative mb-4 overflow-hidden rounded-2xl bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`aspect-video w-full object-cover ${!isStreaming ? 'hidden' : ''}`}
            />
            {!isStreaming && (
              <div className="flex aspect-video items-center justify-center">
                <div className="text-center">
                  <CameraIcon className="mx-auto mb-3 h-10 w-10 text-zinc-700" />
                  <p className="text-sm text-zinc-500">Camera is off</p>
                </div>
              </div>
            )}
            {/* Corner brackets overlay */}
            {isStreaming && (
              <div className="pointer-events-none absolute inset-4">
                <div className="absolute left-0 top-0 h-6 w-6 border-l-2 border-t-2 border-teal-500/40" />
                <div className="absolute right-0 top-0 h-6 w-6 border-r-2 border-t-2 border-teal-500/40" />
                <div className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-teal-500/40" />
                <div className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-teal-500/40" />
              </div>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />

          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add a note to this capture..."
            className="mb-4 w-full rounded-xl border border-[#1e1e21] bg-[#0a0a0b] px-4 py-2.5 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-teal-500/40 focus:outline-none"
          />

          <div className="flex gap-3">
            {!isStreaming ? (
              <button onClick={startCamera} className="flex-1 rounded-xl bg-teal-500 py-3 text-sm font-semibold text-[#0a0a0b] hover:bg-teal-400">
                Start Camera
              </button>
            ) : (
              <>
                <button onClick={capturePhoto} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 py-3 text-sm font-semibold text-[#0a0a0b] hover:bg-teal-400">
                  <CameraIcon className="h-4 w-4" /> Capture
                </button>
                <button onClick={stopCamera} className="rounded-xl border border-[#1e1e21] px-4 py-3 text-sm text-zinc-400 hover:bg-[#18181b]">
                  Stop
                </button>
              </>
            )}
          </div>
        </div>

        {/* Photo gallery */}
        <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6">
          <div className="mb-4">
            <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">Gallery</p>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">Captured evidence ({photos.length})</h2>
          </div>
          {photos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#1e1e21] bg-[#0d0d0f] px-5 py-8 text-center">
              <p className="font-medium text-zinc-300">No photos captured</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">Start the camera and capture evidence photos with automatic timestamps.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {photos.map((photo) => (
                <div key={photo.id} className="overflow-hidden rounded-2xl border border-[#1e1e21] bg-[#0d0d0f]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.dataUrl} alt="Evidence" className="aspect-video w-full object-cover" />
                  <div className="p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <Clock className="h-3 w-3" />
                        {new Date(photo.timestamp).toLocaleString()}
                      </div>
                      {photo.location && (
                        <div className="flex items-center gap-1 text-xs text-zinc-500">
                          <MapPin className="h-3 w-3" />
                          {photo.location.lat.toFixed(4)}, {photo.location.lng.toFixed(4)}
                        </div>
                      )}
                    </div>
                    {photo.note && <p className="mb-2 text-sm text-zinc-300">{photo.note}</p>}
                    <div className="flex gap-1">
                      <button onClick={() => downloadPhoto(photo)} className="rounded-lg p-2 text-zinc-500 hover:bg-[#18181b] hover:text-zinc-300">
                        <Download className="h-4 w-4" />
                      </button>
                      <button onClick={() => deletePhoto(photo.id)} className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-400">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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
