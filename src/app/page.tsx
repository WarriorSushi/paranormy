'use client';

import {
  Activity, Mic, Camera, FileText, Shield, Radio,
  Compass, Thermometer, Eye, ChevronRight, Zap,
  Lock, Wifi, WifiOff, BarChart3, ArrowRight
} from 'lucide-react';
import Link from 'next/link';

const features = [
  {
    icon: Activity,
    title: 'EMF Scanner',
    description: 'Real-time electromagnetic field detection using device sensors. Color-coded intensity gauge with anomaly alerts and historical tracking.',
    color: 'text-teal-500',
  },
  {
    icon: Mic,
    title: 'EVP Recorder',
    description: 'Capture and analyze electronic voice phenomena. Real-time waveform visualization, frequency spectrum, and variable speed playback.',
    color: 'text-teal-500',
  },
  {
    icon: Camera,
    title: 'Photo Evidence',
    description: 'Capture photos with automatic timestamp and geolocation overlay. Organize evidence by case with notes and tags.',
    color: 'text-teal-500',
  },
  {
    icon: Thermometer,
    title: 'Environment Monitor',
    description: 'Track ambient light, device motion, acceleration, and orientation. Multi-sensor dashboard with real-time readings.',
    color: 'text-amber-500',
  },
  {
    icon: Shield,
    title: 'Case Management',
    description: 'Create investigation cases with locations, dates, and team members. Track status from planning through review to closure.',
    color: 'text-amber-500',
  },
  {
    icon: FileText,
    title: 'Report Generator',
    description: 'Compile all evidence, sensor data, and logs into a professional investigation report. Export as PDF.',
    color: 'text-amber-500',
  },
];

const stats = [
  { value: '6', label: 'Investigation tools' },
  { value: '0', label: 'Data uploaded' },
  { value: '100%', label: 'Client-side' },
  { value: 'Free', label: 'Forever' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Header */}
      <header className="border-b border-[#1e1e21]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center">
              <Eye className="w-4 h-4 text-teal-500" />
            </div>
            <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
              Paranormy
            </span>
          </div>
          <Link
            href="/app/"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-500 text-[#0a0a0b] text-sm font-semibold hover:bg-teal-400 transition-colors"
          >
            Launch App
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 scan-lines opacity-30" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 sm:pt-28 sm:pb-24 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-500 text-xs font-medium mb-6">
              <WifiOff className="w-3 h-3" />
              100% offline — zero data leaves your device
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
              Professional paranormal
              <br />
              <span className="text-teal-500">investigation toolkit</span>
            </h1>
            <p className="text-lg sm:text-xl text-zinc-400 leading-relaxed mb-8 max-w-2xl">
              EMF scanning, EVP recording, evidence management, and case reports — 
              all running in your browser. No downloads, no accounts, no data collection.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/app/"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-teal-500 text-[#0a0a0b] font-semibold hover:bg-teal-400 transition-colors"
              >
                Start Investigation
                <ChevronRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-[#1e1e21] text-zinc-300 font-medium hover:bg-[#111113] transition-colors"
              >
                See All Tools
              </a>
            </div>
          </div>

          {/* Floating sensor visualization */}
          <div className="hidden lg:block absolute right-8 top-1/2 -translate-y-1/2">
            <div className="relative w-64 h-64">
              <div className="absolute inset-0 rounded-full border border-teal-500/20 pulse-glow" />
              <div className="absolute inset-4 rounded-full border border-teal-500/10" />
              <div className="absolute inset-8 rounded-full border border-teal-500/5" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Activity className="w-12 h-12 text-teal-500 glow-teal" />
              </div>
              {/* Orbiting dots */}
              <div className="absolute top-2 left-1/2 w-2 h-2 rounded-full bg-teal-500/60" />
              <div className="absolute bottom-8 right-4 w-1.5 h-1.5 rounded-full bg-amber-500/60" />
              <div className="absolute top-1/3 left-4 w-1 h-1 rounded-full bg-teal-500/40" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-[#1e1e21] bg-[#111113]/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-teal-500">
                  {stat.value}
                </div>
                <div className="text-sm text-zinc-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold mb-4">
              Everything you need for an investigation
            </h2>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Six professional tools in one browser-based toolkit. 
              No apps to install, no accounts to create, no data to leak.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature, i) => (
              <div
                key={i}
                className="group p-6 rounded-xl bg-[#111113] border border-[#1e1e21] hover:border-teal-500/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-[#18181b] flex items-center justify-center mb-4">
                  <feature.icon className={`w-5 h-5 ${feature.color}`} />
                </div>
                <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy section */}
      <section className="py-16 sm:py-24 border-t border-[#1e1e21]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center mx-auto mb-6">
              <Lock className="w-6 h-6 text-teal-500" />
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold mb-4">
              Your data never leaves your device
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed mb-8">
              All recordings, photos, sensor data, and case files are stored locally 
              in your browser. No servers, no cloud sync, no telemetry. 
              Close the tab and your data stays on your device — permanently private.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: WifiOff, text: 'Works offline' },
                { icon: Lock, text: 'Zero data collection' },
                { icon: Zap, text: 'Instant — no loading' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-center gap-2 p-3 rounded-lg bg-[#111113] border border-[#1e1e21]">
                  <item.icon className="w-4 h-4 text-teal-500" />
                  <span className="text-sm font-medium">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24 border-t border-[#1e1e21]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold mb-4">
            Ready to investigate?
          </h2>
          <p className="text-zinc-400 text-lg mb-8">
            Launch the toolkit and start your first case.
          </p>
          <Link
            href="/app/"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-teal-500 text-[#0a0a0b] font-semibold text-lg hover:bg-teal-400 transition-colors"
          >
            Launch Paranormy
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1e1e21] py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-teal-500" />
            <span className="font-[family-name:var(--font-display)] text-sm font-semibold">Paranormy</span>
          </div>
          <p className="text-xs text-zinc-600">
            All processing happens in your browser. No data is collected or transmitted.
          </p>
        </div>
      </footer>
    </div>
  );
}
