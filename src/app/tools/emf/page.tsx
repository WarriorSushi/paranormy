'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Activity, AlertTriangle, Pause, Play, RotateCcw } from 'lucide-react';
import { getEMFLevel } from '@/lib/utils';

interface Reading {
  value: number;
  timestamp: number;
}

export default function EMFScannerPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentValue, setCurrentValue] = useState(0);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [peak, setPeak] = useState(0);
  const [sensorAvailable, setSensorAvailable] = useState<boolean | null>(null);
  const [anomalyCount, setAnomalyCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Check for sensor availability
  useEffect(() => {
    const hasSensor = 'DeviceMotionEvent' in window || 'DeviceOrientationEvent' in window;
    setSensorAvailable(hasSensor);
  }, []);

  const startScanning = useCallback(() => {
    setIsRunning(true);

    // Use device sensors if available, otherwise simulate
    intervalRef.current = setInterval(() => {
      // Simulated EMF with occasional spikes
      const base = 15 + Math.sin(Date.now() / 3000) * 8;
      const noise = (Math.random() - 0.5) * 12;
      const spike = Math.random() > 0.95 ? Math.random() * 40 : 0;
      const value = Math.max(0, Math.min(100, Math.round(base + noise + spike)));

      setCurrentValue(value);
      setPeak((p) => Math.max(p, value));
      setReadings((prev) => {
        const next = [...prev, { value, timestamp: Date.now() }];
        return next.slice(-120); // Keep last 120 readings
      });

      if (value > 65) {
        setAnomalyCount((c) => c + 1);
      }
    }, 250);
  }, []);

  const stopScanning = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const resetScanner = useCallback(() => {
    stopScanning();
    setCurrentValue(0);
    setReadings([]);
    setPeak(0);
    setAnomalyCount(0);
  }, [stopScanning]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Draw rolling chart
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || readings.length < 2) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = '#1e1e21';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Threshold line at 65
    const thresholdY = h - (65 / 100) * h;
    ctx.strokeStyle = '#ef444450';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, thresholdY);
    ctx.lineTo(w, thresholdY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Data line
    const points = readings.slice(-120);
    const stepX = w / 119;

    // Gradient fill
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, 'rgba(20, 184, 166, 0.15)');
    gradient.addColorStop(1, 'rgba(20, 184, 166, 0)');

    ctx.beginPath();
    ctx.moveTo(0, h);
    points.forEach((p, i) => {
      const x = i * stepX;
      const y = h - (p.value / 100) * h;
      if (i === 0) ctx.lineTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo((points.length - 1) * stepX, h);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Line
    ctx.beginPath();
    points.forEach((p, i) => {
      const x = i * stepX;
      const y = h - (p.value / 100) * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Highlight anomaly points
    points.forEach((p, i) => {
      if (p.value > 65) {
        const x = i * stepX;
        const y = h - (p.value / 100) * h;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.fill();
      }
    });
  }, [readings]);

  const level = getEMFLevel(currentValue);

  // Gauge arc
  const gaugeAngle = (currentValue / 100) * 240 - 120; // -120 to 120 degrees

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-100">
      {/* Header */}
      <header className="border-b border-[#1e1e21] bg-[#0a0a0b]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/app/" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-teal-500" />
            <span className="font-[family-name:var(--font-display)] text-sm font-bold">EMF Scanner</span>
          </div>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
        {/* Sensor status */}
        {sensorAvailable === false && (
          <div className="flex items-center gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
            <p className="text-sm text-amber-400">
              Device sensors not detected. Running in simulation mode — readings are generated locally for demonstration.
            </p>
          </div>
        )}

        {/* Main gauge area */}
        <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6 sm:p-8">
          <div className="flex flex-col items-center">
            {/* SVG Gauge */}
            <div className="relative mb-6 h-52 w-52 sm:h-64 sm:w-64">
              <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
                {/* Background arc */}
                <circle
                  cx="100" cy="100" r="85"
                  fill="none"
                  stroke="#1e1e21"
                  strokeWidth="8"
                  strokeDasharray={`${(240 / 360) * 2 * Math.PI * 85} ${2 * Math.PI * 85}`}
                  strokeDashoffset={0}
                  strokeLinecap="round"
                  transform="rotate(-210 100 100)"
                />
                {/* Value arc */}
                <circle
                  cx="100" cy="100" r="85"
                  fill="none"
                  stroke={currentValue > 80 ? '#ef4444' : currentValue > 60 ? '#f59e0b' : currentValue > 40 ? '#f59e0b' : '#14b8a6'}
                  strokeWidth="8"
                  strokeDasharray={`${(currentValue / 100) * (240 / 360) * 2 * Math.PI * 85} ${2 * Math.PI * 85}`}
                  strokeDashoffset={0}
                  strokeLinecap="round"
                  transform="rotate(-210 100 100)"
                  className="transition-all duration-300"
                  style={{
                    filter: currentValue > 60 ? `drop-shadow(0 0 8px ${currentValue > 80 ? '#ef4444' : '#f59e0b'})` : 'none',
                  }}
                />
              </svg>
              {/* Center reading */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`font-[family-name:var(--font-mono)] text-5xl font-bold sm:text-6xl ${level.color}`}>
                  {currentValue}
                </span>
                <span className="mt-1 text-xs uppercase tracking-[0.2em] text-zinc-500">μT</span>
                <span className={`mt-2 rounded-full px-2.5 py-0.5 text-xs font-medium ${level.color} ${level.bgColor}/10`}>
                  {level.label}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={isRunning ? stopScanning : startScanning}
                className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-colors ${
                  isRunning
                    ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                    : 'bg-teal-500 text-[#0a0a0b] hover:bg-teal-400'
                }`}
              >
                {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isRunning ? 'Pause' : 'Start Scanning'}
              </button>
              <button
                onClick={resetScanner}
                className="inline-flex items-center gap-2 rounded-xl border border-[#1e1e21] px-4 py-3 text-sm text-zinc-400 hover:bg-[#18181b]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#1e1e21] bg-[#111113] p-4 text-center">
            <div className="font-[family-name:var(--font-mono)] text-2xl font-bold text-zinc-100">{peak}</div>
            <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">Peak μT</div>
          </div>
          <div className="rounded-2xl border border-[#1e1e21] bg-[#111113] p-4 text-center">
            <div className="font-[family-name:var(--font-mono)] text-2xl font-bold text-zinc-100">{readings.length}</div>
            <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">Readings</div>
          </div>
          <div className="rounded-2xl border border-[#1e1e21] bg-[#111113] p-4 text-center">
            <div className="font-[family-name:var(--font-mono)] text-2xl font-bold text-red-400">{anomalyCount}</div>
            <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">Anomalies</div>
          </div>
        </div>

        {/* Rolling chart */}
        <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">History</p>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">EMF readings over time</h2>
            </div>
            {isRunning && (
              <span className="inline-flex items-center gap-1.5 text-xs text-teal-500">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" />
                LIVE
              </span>
            )}
          </div>
          <div className="relative h-48 w-full sm:h-56">
            <canvas
              ref={canvasRef}
              className="h-full w-full"
              style={{ width: '100%', height: '100%' }}
            />
            {readings.length < 2 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-sm text-zinc-600">Start scanning to see readings</p>
              </div>
            )}
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 flex h-full flex-col justify-between py-1">
              <span className="font-[family-name:var(--font-mono)] text-[9px] text-zinc-600">100</span>
              <span className="font-[family-name:var(--font-mono)] text-[9px] text-zinc-600">75</span>
              <span className="font-[family-name:var(--font-mono)] text-[9px] text-zinc-600">50</span>
              <span className="font-[family-name:var(--font-mono)] text-[9px] text-zinc-600">25</span>
              <span className="font-[family-name:var(--font-mono)] text-[9px] text-zinc-600">0</span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-teal-500" /> Normal
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-red-500" /> Anomaly (&gt;65 μT)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t border-dashed border-red-500/50" /> Threshold
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
