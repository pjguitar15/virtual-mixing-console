import { METER_SEGMENTS } from '@/lib/constants/mixer';

type SignalMeterProps = {
  level: number;
};

export function SignalMeter({ level }: SignalMeterProps) {
  const activeSegments = Math.max(0, Math.min(METER_SEGMENTS, Math.round(level * METER_SEGMENTS)));

  return (
    <div className="flex h-64 w-16 flex-col justify-end gap-1 rounded-xl border border-slate-700/80 bg-slate-900/50 p-2">
      {Array.from({ length: METER_SEGMENTS }).map((_, index) => {
        const isActive = index >= METER_SEGMENTS - activeSegments;
        const zone = (METER_SEGMENTS - 1 - index) / METER_SEGMENTS;

        let activeColor = 'bg-emerald-400';
        if (zone > 0.65) activeColor = 'bg-amber-400';
        if (zone > 0.85) activeColor = 'bg-rose-500';

        return (
          <div
            key={index}
            className={`h-3 rounded-sm transition-colors ${isActive ? activeColor : 'bg-slate-700/70'}`}
          />
        );
      })}
      <span className="mt-2 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">Signal</span>
    </div>
  );
}
