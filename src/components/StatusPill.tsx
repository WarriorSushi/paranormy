interface StatusPillProps {
  status: 'planning' | 'active' | 'review' | 'closed';
}

const styles = {
  planning: 'bg-zinc-500/10 text-zinc-400',
  active: 'bg-teal-500/10 text-teal-500',
  review: 'bg-amber-500/10 text-amber-500',
  closed: 'bg-zinc-700/20 text-zinc-500',
};

export default function StatusPill({ status }: StatusPillProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
