import { LayoutDashboard, type LucideIcon } from 'lucide-react';

interface Card {
  label: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
}

/* Shell only — values stay empty until the Team portal is wired to real
   records. No placeholder agency data is ever shown. */
const CARDS: Card[] = [
  { label: 'ACTIVE SHIFT', value: '—', subtitle: 'No active shift right now', icon: LayoutDashboard },
  { label: 'NEXT SHIFT', value: '—', subtitle: 'Nothing scheduled yet', icon: LayoutDashboard },
  { label: 'ASSIGNED MODELS', value: '0', subtitle: 'No models assigned yet', icon: LayoutDashboard },
  { label: 'PENDING TASKS', value: '0', subtitle: 'No open tasks', icon: LayoutDashboard },
];

export default function TeamDashboard() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-white">Team Dashboard</h1>
        <p className="mt-2 text-sm text-[#888888]">
          Your shift overview, assigned models &amp; pending tasks at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {CARDS.map((card) => (
          <div key={card.label} className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-6">
            <p className="text-[11px] tracking-wide text-[#888888]">{card.label}</p>
            <p className="mt-3 text-3xl font-semibold text-white">{card.value}</p>
            <p className="mt-2 text-xs text-[#666666]">{card.subtitle}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#0A0A0A] p-10 text-center">
        <p className="text-sm font-medium text-white">Ready to build</p>
        <p className="max-w-sm text-xs leading-relaxed text-[#666666]">
          This dashboard shell is in place — shift, model, and task data will appear here once the
          Team portal pages are wired up.
        </p>
      </div>
    </div>
  );
}
