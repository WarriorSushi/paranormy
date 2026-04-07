'use client';

import { useState, useEffect, useCallback } from 'react';
import { db, type Case } from '@/lib/db';
import { generateId, formatDate, getStatusColor, getStatusBg } from '@/lib/utils';
import {
  Plus, Shield, MapPin, Calendar, MoreHorizontal,
  Eye, ArrowRight, Trash2, Search, Filter,
  Activity, Mic, Camera, FileText
} from 'lucide-react';
import Link from 'next/link';

export default function AppDashboard() {
  const [cases, setCases] = useState<Case[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [newCase, setNewCase] = useState({ name: '', location: '', notes: '' });
  const [loading, setLoading] = useState(true);

  const loadCases = useCallback(async () => {
    try {
      const allCases = await db.cases.orderBy('createdAt').reverse().toArray();
      setCases(allCases);
    } catch {
      // IndexedDB not available
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCases();
  }, [loadCases]);

  const createCase = async () => {
    if (!newCase.name.trim()) return;
    const now = Date.now();
    const caseData: Case = {
      id: generateId(),
      name: newCase.name.trim(),
      location: newCase.location.trim(),
      date: new Date().toISOString().split('T')[0],
      status: 'planning',
      notes: newCase.notes.trim(),
      createdAt: now,
      updatedAt: now,
    };
    await db.cases.add(caseData);
    setNewCase({ name: '', location: '', notes: '' });
    setShowCreate(false);
    loadCases();
  };

  const deleteCase = async (id: string) => {
    await db.cases.delete(id);
    await db.evidence.where('caseId').equals(id).delete();
    await db.logs.where('caseId').equals(id).delete();
    loadCases();
  };

  const filtered = cases.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* App Header */}
      <header className="sticky top-0 z-50 border-b border-[#1e1e21] bg-[#0a0a0b]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-teal-500/10 flex items-center justify-center">
              <Eye className="w-3.5 h-3.5 text-teal-500" />
            </div>
            <span className="font-[family-name:var(--font-display)] text-sm font-bold">Paranormy</span>
          </Link>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500 text-[#0a0a0b] text-sm font-semibold hover:bg-teal-400 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Case
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Page title + search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">Investigations</h1>
            <p className="text-sm text-zinc-500 mt-1">{cases.length} case{cases.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search cases..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#111113] border border-[#1e1e21] text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-teal-500/50"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#111113] border border-[#1e1e21] text-sm text-zinc-300 focus:outline-none focus:border-teal-500/50"
            >
              <option value="all">All</option>
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="review">Review</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Activity className="w-6 h-6 text-teal-500 animate-spin" />
          </div>
        )}

        {/* Empty state */}
        {!loading && cases.length === 0 && (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-[#111113] border border-[#1e1e21] flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-zinc-600" />
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold mb-2">No investigations yet</h2>
            <p className="text-zinc-500 mb-6 max-w-sm mx-auto">
              Create your first case to start using the investigation toolkit.
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-500 text-[#0a0a0b] font-semibold hover:bg-teal-400 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create First Case
            </button>
          </div>
        )}

        {/* Case grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="group p-5 rounded-xl bg-[#111113] border border-[#1e1e21] hover:border-teal-500/30 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(c.status)} ${getStatusBg(c.status)}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${c.status === 'active' ? 'bg-teal-500' : c.status === 'review' ? 'bg-amber-500' : 'bg-zinc-500'}`} />
                    {c.status}
                  </div>
                  <button
                    onClick={() => deleteCase(c.id)}
                    className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h3 className="font-[family-name:var(--font-display)] text-base font-semibold mb-1.5 truncate">{c.name}</h3>
                {c.location && (
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500 mb-1">
                    <MapPin className="w-3 h-3" />
                    {c.location}
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-xs text-zinc-600 mb-4">
                  <Calendar className="w-3 h-3" />
                  {formatDate(c.createdAt)}
                </div>
                <Link
                  href={`/app/case/?id=${c.id}`}
                  className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg border border-[#1e1e21] text-sm font-medium text-zinc-300 hover:bg-[#18181b] hover:border-teal-500/20 transition-colors"
                >
                  Open Investigation
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Case Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowCreate(false)}>
          <div className="w-full max-w-md bg-[#111113] border border-[#1e1e21] rounded-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold mb-4">New Investigation</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Case Name</label>
                <input
                  type="text"
                  value={newCase.name}
                  onChange={(e) => setNewCase(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Waverly Hills Sanatorium"
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0b] border border-[#1e1e21] text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-teal-500/50"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Location</label>
                <input
                  type="text"
                  value={newCase.location}
                  onChange={(e) => setNewCase(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g. Louisville, KY"
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0b] border border-[#1e1e21] text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-teal-500/50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Notes</label>
                <textarea
                  value={newCase.notes}
                  onChange={(e) => setNewCase(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Initial observations, team members, objectives..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0b] border border-[#1e1e21] text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-teal-500/50 resize-none"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button
                onClick={() => setShowCreate(false)}
                className="flex-1 py-2 rounded-lg border border-[#1e1e21] text-sm font-medium text-zinc-400 hover:bg-[#18181b] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createCase}
                disabled={!newCase.name.trim()}
                className="flex-1 py-2 rounded-lg bg-teal-500 text-[#0a0a0b] text-sm font-semibold hover:bg-teal-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Create Case
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
