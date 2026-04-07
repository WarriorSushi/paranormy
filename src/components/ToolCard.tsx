'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ToolCardProps {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  accent?: 'teal' | 'amber' | 'red';
}

export default function ToolCard({ href, icon: Icon, title, description, accent = 'teal' }: ToolCardProps) {
  const color = accent === 'amber' ? 'text-amber-500 border-amber-500/20 hover:border-amber-500/40' : accent === 'red' ? 'text-red-500 border-red-500/20 hover:border-red-500/40' : 'text-teal-500 border-teal-500/20 hover:border-teal-500/40';

  return (
    <Link href={href} className={`group block rounded-2xl border bg-[#111113] p-5 transition-all hover:bg-[#151518] ${color}`}>
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-black/20">
        <Icon className={`h-5 w-5 ${color.split(' ')[0]}`} />
      </div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="font-[family-name:var(--font-display)] text-base font-semibold text-zinc-100">{title}</h3>
        <ChevronRight className="h-4 w-4 text-zinc-600 transition-transform group-hover:translate-x-0.5" />
      </div>
      <p className="text-sm leading-relaxed text-zinc-400">{description}</p>
    </Link>
  );
}
