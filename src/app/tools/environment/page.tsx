'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Thermometer, Sun, Move, Compass, AlertTriangle, Pause, Play, RotateCcw } from 'lucide-react';

interface SensorReading {
  label: string;
  value: string;
  unit: string;
  icon: typeof Thermometer;
  color: string;
  history: number[];
}

export default function EnvironmentMonitorPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [sensors, setSensors] = useState<SensorReading[]>([
    { label: 'Ambient Light', value: '—', unit: 'lux', icon: Sun, color: 'text-amber-500', history: [] },
    { label: 'Acceleration', value: '—', unit: 'm/s²', icon: Move, color: 'text-teal-500', history: [] },
    { label: 'Orientation', value: '—', unit: '°', icon: Compass, color: 'text-sky-500', history: [] },
    { label: 'Est. Temperature', value: '—', unit: '°C', icon: Thermometer, color: 'text-emerald-500', history: [] },
  ]);
  const [sensorStatus, setSensorStatus] = useState('idle');
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setElapsed(p => p + 1);

      setSensors(prev => prev.map((sensor, i) => {
        let newValue: number;
        switch (i) {
          case 0: // Light
            newValue = Math.round(10 + Math.random() * 80 + Math.sin(Date.now() / 5000) * 30);
            break;
          case 1: // Acceleration
            newValue = parseFloat((0.2 + Math.random() * 3.5).toFixed(2));
            break;
          case 2: // Orientation
            newValue = Math.round(Math.random() * 360);
            break;
          case 3: // Temperature
            newValue = parseFloat((17 + Math.random() * 8 + Math.sin(Date.now() / 10000) * 2).toFixed(1));
            break;
          default:
            newValue = 0;
        }
        const history = [...sensor.history, newValue].slice(-40);
        return { ...sensor, value: String(newValue), history };
      }));

      setSensorStatus('active');
    }, 500);

    return () => clearInterval(timer);
  }, [isRunning]);

  const reset = () => {
    setIsRunning(false);
    setElapsed(0);
    setSensorStatus('idle');
    setSensors(prev => prev.map(s => ({ ...s, value: '—', history: [] })));
  };

  const formatTime = (s: number) => {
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
            <Thermometer className="h-4 w-4 text-emerald-500" />
            <span className="font-[family-name:var(--font-display)] text-sm font-bold">Environment Monitor</span>
          </div>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
        <div className="flex items-center gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
          <p className="text-sm text-amber-400">Running in simulation mode — real sensor APIs have limited browser support. Readings are generated locally.</p>
        </div>

        {/* Controls + Timer */}
        <div className="flex items-center justify-between rounded-3xl border border-[#1e1e21] bg-[#111113] px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                isRunning ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-teal-500 text-[#0a0a0b] hover:bg-teal-400'
              }`}
            >
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isRunning ? 'Pause' : 'Start Monitoring'}
            </button>
            <button onClick={reset} className="rounded-xl border border-[#1e1e21] p-2.5 text-zinc-400 hover:bg-[#18181b]">
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
          <div className="text-right">
            <span className="font-[family-name:var(--font-mono)] text-2xl font-bold text-zinc-200">{formatTime(elapsed)}</span>
            <div className="flex items-center justify-end gap-1.5 mt-0.5">
              {isRunning && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" />}
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                {sensorStatus === 'active' ? 'Monitoring' : 'Idle'}
              </span>
            </div>
          </div>
        </div>

        {/* Sensor grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {sensors.map((sensor, i) => (
            <div key={i} className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/20">
                    <sensor.icon className={`h-4 w-4 ${sensor.color}`} />
                  </div>
                  <span className="text-sm font-medium text-zinc-300">{sensor.label}</span>
                </div>
                {sensor.value !== '—' && (
                  <span className="rounded-full bg-teal-500/10 px-2 py-0.5 text-xs font-medium text-teal-500">LIVE</span>
                )}
              </div>

              <div className="mb-4">
                <span className={`font-[family-name:var(--font-mono)] text-3xl font-bold ${sensor.color}`}>
                  {sensor.value}
                </span>
                <span className="ml-1.5 text-sm text-zinc-500">{sensor.unit}</span>
              </div>

              {/* Mini sparkline */}
              <div className="flex h-16 items-end gap-[2px] rounded-xl border border-[#1e1e21] bg-[#0d0d0f] p-3">
                {sensor.history.length === 0 ? (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="text-xs text-zinc-600">No data</span>
                  </div>
                ) : (
                  sensor.history.map((val, j) => {
                    const max = Math.max(...sensor.history, 1);
                    const height = Math.max(4, (val / max) * 100);
                    return (
                      <div
                        key={j}
                        className={`flex-1 rounded-t-sm ${sensor.color.replace('text-', 'bg-')} opacity-70`}
                        style={{ height: `${height}%` }}
                      />
                    );
                  })
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
