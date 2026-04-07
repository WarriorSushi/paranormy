'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { db, type Case as CaseType, type Evidence, type LogEntry } from '@/lib/db';
import { formatDateTime, generateId, getEMFLevel } from '@/lib/utils';
import ToolCard from '@/components/ToolCard';
import StatusPill from '@/components/StatusPill';
import {
  ArrowLeft, Activity, Mic, Camera, Thermometer, FileText, MapPin,
  Plus, Save, Radio, Shield, Clock, Sparkles
} from 'lucide-react';

export default function CaseDetailPage() {
  return (
    <Suspense fallback={<CaseLoadingFallback />}>
      <CaseDetailInner />
    </Suspense>
  );
}

function CaseDetailInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id') || '';
  const [caseItem, setCaseItem] = useState<CaseType | null>(null);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [note, setNote] = useState('');
  const [emfPreview, setEmfPreview] = useState(12);

  const load = useCallback(async () => {
    if (!id) return;
    const c = await db.cases.get(id);
    const ev = await db.evidence.where('caseId').equals(id).reverse().sortBy('createdAt');
    const lg = await db.logs.where('caseId').equals(id).reverse().sortBy('timestamp');
    setCaseItem(c ?? null);
    setEvidence(ev.reverse());
    setLogs(lg.reverse());
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const timer = setInterval(() => {
      setEmfPreview((v) => {
        const next = Math.max(5, Math.min(92, v + (Math.random() * 24 - 12)));
        return Math.round(next);
      });
    }, 1400);
    return () => clearInterval(timer);
  }, []);

  const addManualLog = async () => {
    if (!note.trim() || !id) return;
    await db.logs.add({
      id: generateId(),
      caseId: id,
      timestamp: Date.now(),
      type: 'manual',
      message: note.trim(),
    });
    setNote('');
    load();
  };

  const summary = useMemo(() => {
    const photos = evidence.filter((e) => e.type === 'photo').length;
    const audio = evidence.filter((e) => e.type === 'audio').length;
    const emf = evidence.filter((e) => e.type === 'emf').length;
    return { photos, audio, emf };
  }, [evidence]);

  if (!id || !caseItem) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] text-zinc-200">
        <div className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-4">
          <div className="text-center">
            <Shield className="mx-auto mb-4 h-10 w-10 text-zinc-700" />
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">Case not found</h1>
            <Link href="/app/" className="mt-4 inline-flex items-center gap-2 text-sm text-teal-500">
              <ArrowLeft className="h-4 w-4" /> Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const emfLevel = getEMFLevel(emfPreview);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-100">
      <header className="border-b border-[#1e1e21] bg-[#0a0a0b]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <Link href="/app/" className="mb-3 inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300">
              <ArrowLeft className="h-4 w-4" /> All investigations
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight sm:text-3xl">{caseItem.name}</h1>
              <StatusPill status={caseItem.status} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-zinc-500">
              {caseItem.location ? <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {caseItem.location}</span> : null}
              <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Updated {formatDateTime(caseItem.updatedAt)}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="mb-1 text-xs uppercase tracking-[0.22em] text-zinc-500">Live readout preview</p>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">Field dashboard</h2>
              </div>
              <div className={`rounded-full px-3 py-1 text-xs font-medium ${emfLevel.color} ${emfLevel.bgColor}/10`}>
                {emfLevel.label}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <MetricCard label="EMF" value={`${emfPreview} μT`} accent={emfLevel.bgColor} icon={Activity} />
              <MetricCard label="Motion" value={`${Math.round(0.3 + Math.random() * 2.8)} m/s²`} accent="bg-amber-500" icon={Radio} />
              <MetricCard label="Light" value={`${Math.round(12 + Math.random() * 62)} lx`} accent="bg-teal-500" icon={Sparkles} />
              <MetricCard label="Temp" value={`${Math.round(16 + Math.random() * 8)}°C`} accent="bg-zinc-500" icon={Thermometer} />
            </div>
            <div className="mt-6 rounded-2xl border border-[#1e1e21] bg-[#0d0d0f] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-300">EMF intensity graph</span>
                <span className="font-[family-name:var(--font-mono)] text-xs text-zinc-500">LIVE</span>
              </div>
              <div className="flex h-32 items-end gap-1.5">
                {Array.from({ length: 24 }).map((_, i) => {
                  const value = i === 23 ? emfPreview : Math.max(6, Math.min(88, emfPreview + Math.round(Math.sin(i / 3) * 18 + (Math.random() * 12 - 6))));
                  const barColor = value > 70 ? 'bg-red-500' : value > 45 ? 'bg-amber-500' : 'bg-teal-500';
                  return <div key={i} className={`flex-1 rounded-t-sm ${barColor} ${i > 20 ? 'opacity-100' : 'opacity-70'}`} style={{ height: `${value}%` }} />;
                })}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6">
              <p className="mb-1 text-xs uppercase tracking-[0.22em] text-zinc-500">Case summary</p>
              <div className="grid grid-cols-3 gap-3 pt-3">
                <SummaryCell label="Photos" value={summary.photos} />
                <SummaryCell label="Audio" value={summary.audio} />
                <SummaryCell label="EMF logs" value={summary.emf} />
              </div>
            </div>
            <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6">
              <p className="mb-1 text-xs uppercase tracking-[0.22em] text-zinc-500">Field note</p>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Document an anomaly, observation, or team note..."
                rows={5}
                className="mt-3 w-full rounded-2xl border border-[#1e1e21] bg-[#0a0a0b] px-4 py-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-teal-500/40 focus:outline-none"
              />
              <button onClick={addManualLog} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-[#0a0a0b] hover:bg-teal-400">
                <Save className="h-4 w-4" /> Save note
              </button>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">Toolkit</p>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">Investigation tools</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <ToolCard href="/tools/emf/" icon={Activity} title="EMF scanner" description="Live field meter with anomaly thresholding, rolling graph, and alert states." />
            <ToolCard href="/tools/evp/" icon={Mic} title="EVP recorder" description="Record, review, and tag suspicious audio moments with waveform preview." accent="amber" />
            <ToolCard href="/tools/photo/" icon={Camera} title="Photo evidence" description="Capture stills with timestamps, notes, and case-linked evidence storage." />
            <ToolCard href="/tools/environment/" icon={Thermometer} title="Environment monitor" description="Watch light, motion, and atmosphere readings in one dark-room dashboard." accent="amber" />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">Evidence</p>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">Recent captures</h2>
              </div>
              <button className="inline-flex items-center gap-2 rounded-xl border border-[#1e1e21] px-3 py-2 text-sm text-zinc-300 hover:bg-[#18181b]">
                <Plus className="h-4 w-4" /> Add manual
              </button>
            </div>
            {evidence.length === 0 ? (
              <EmptyBlock title="No evidence saved yet" description="Open a tool and start capturing readings, recordings, or photos into this case." />
            ) : (
              <div className="space-y-3">
                {evidence.slice(-6).reverse().map((item) => (
                  <div key={item.id} className="rounded-2xl border border-[#1e1e21] bg-[#0d0d0f] p-4">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-medium capitalize text-zinc-200">{item.type} evidence</span>
                      <span className="font-[family-name:var(--font-mono)] text-xs text-zinc-500">{formatDateTime(item.createdAt)}</span>
                    </div>
                    <p className="text-sm text-zinc-500">{item.metadata.notes || 'Captured in-field and attached to this investigation.'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6">
            <div className="mb-4">
              <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">Logbook</p>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">Session timeline</h2>
            </div>
            {logs.length === 0 ? (
              <EmptyBlock title="No logs yet" description="Use the field note box above to record observations as the investigation unfolds." />
            ) : (
              <div className="space-y-3">
                {logs.slice(-8).reverse().map((entry) => (
                  <div key={entry.id} className="rounded-2xl border border-[#1e1e21] bg-[#0d0d0f] p-4">
                    <div className="mb-1 flex items-center justify-between gap-3">
                      <span className="text-xs uppercase tracking-[0.18em] text-zinc-500">{entry.type}</span>
                      <span className="font-[family-name:var(--font-mono)] text-xs text-zinc-500">{formatDateTime(entry.timestamp)}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-zinc-300">{entry.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-[#1e1e21] bg-[#111113] p-6">
          <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">Report</p>
          <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">Investigation report</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
                Compile all case notes, evidence counts, timestamps, and sensor summaries into a polished report for team review.
              </p>
            </div>
            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-[#0a0a0b] hover:bg-amber-400">
              <FileText className="h-4 w-4" /> Generate report
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

function MetricCard({ label, value, accent, icon: Icon }: { label: string; value: string; accent: string; icon: typeof Activity }) {
  return (
    <div className="rounded-2xl border border-[#1e1e21] bg-[#0d0d0f] p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs uppercase tracking-[0.18em] text-zinc-500">{label}</span>
        <div className={`h-2.5 w-2.5 rounded-full ${accent}`} />
      </div>
      <div className="flex items-end justify-between gap-3">
        <span className="font-[family-name:var(--font-mono)] text-lg font-semibold text-zinc-100">{value}</span>
        <Icon className="h-4 w-4 text-zinc-600" />
      </div>
    </div>
  );
}

function SummaryCell({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-[#1e1e21] bg-[#0d0d0f] p-4 text-center">
      <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-100">{value}</div>
      <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">{label}</div>
    </div>
  );
}

function EmptyBlock({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#1e1e21] bg-[#0d0d0f] px-5 py-8 text-center">
      <p className="font-medium text-zinc-300">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-500">{description}</p>
    </div>
  );
}

function CaseLoadingFallback() {
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-200">
      <div className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#1e1e21] border-t-teal-500" />
      </div>
    </div>
  );
}
