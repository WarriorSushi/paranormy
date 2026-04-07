export function generateId(): string {
  return crypto.randomUUID();
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatDateTime(timestamp: number): string {
  return `${formatDate(timestamp)} ${formatTime(timestamp)}`;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'planning': return 'text-zinc-400';
    case 'active': return 'text-teal-500';
    case 'review': return 'text-amber-500';
    case 'closed': return 'text-zinc-600';
    default: return 'text-zinc-400';
  }
}

export function getStatusBg(status: string): string {
  switch (status) {
    case 'planning': return 'bg-zinc-400/10';
    case 'active': return 'bg-teal-500/10';
    case 'review': return 'bg-amber-500/10';
    case 'closed': return 'bg-zinc-600/10';
    default: return 'bg-zinc-400/10';
  }
}

export function getEMFLevel(value: number): { label: string; color: string; bgColor: string } {
  if (value < 20) return { label: 'Normal', color: 'text-emerald-500', bgColor: 'bg-emerald-500' };
  if (value < 40) return { label: 'Low', color: 'text-teal-500', bgColor: 'bg-teal-500' };
  if (value < 60) return { label: 'Moderate', color: 'text-amber-500', bgColor: 'bg-amber-500' };
  if (value < 80) return { label: 'High', color: 'text-orange-500', bgColor: 'bg-orange-500' };
  return { label: 'Extreme', color: 'text-red-500', bgColor: 'bg-red-500' };
}
