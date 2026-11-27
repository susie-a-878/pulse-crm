import { useId, useState } from "react";
import { STAGE_META, type Stage } from "@/lib/types";
import { cn, formatCompactMoney, formatMoney } from "@/lib/utils";

/** Smooth area chart of monthly won revenue, built with plain SVG (no chart library). */
export function RevenueChart({ data }: { data: { label: string; value: number }[] }) {
  const gid = useId();
  const [hover, setHover] = useState<number | null>(null);
  const W = 560;
  const H = 220;
  const pad = { top: 16, right: 12, bottom: 28, left: 44 };
  const max = Math.max(1, ...data.map((d) => d.value)) * 1.15;
  const x = (i: number) => pad.left + (i * (W - pad.left - pad.right)) / Math.max(1, data.length - 1);
  const y = (v: number) => pad.top + (1 - v / max) * (H - pad.top - pad.bottom);
  const pts = data.map((d, i) => [x(i), y(d.value)] as const);

  // Catmull-Rom → cubic Bézier for a smooth line.
  const line = pts.reduce((acc, [px, py], i) => {
    if (i === 0) return `M ${px} ${py}`;
    const [x0, y0] = pts[i - 2] ?? pts[i - 1]!;
    const [x1, y1] = pts[i - 1]!;
    const [x3, y3] = pts[i + 1] ?? [px, py];
    const c1 = [x1 + (px - x0) / 6, y1 + (py - y0) / 6];
    const c2 = [px - (x3 - x1) / 6, py - (y3 - y1) / 6];
    return `${acc} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${px} ${py}`;
  }, "");
  const area = `${line} L ${x(data.length - 1)} ${H - pad.bottom} L ${x(0)} ${H - pad.bottom} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Monthly won revenue">
        <defs>
          <linearGradient id={`${gid}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7c3aed" stopOpacity="0.28" />
            <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${gid}-line`} x1="0" x2="1">
            <stop offset="0" stopColor="#7c3aed" />
            <stop offset="1" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} stroke="#eef0f6" />
            <text x={pad.left - 8} y={y(t) + 4} textAnchor="end" className="fill-slate-400 text-[10px]">
              {formatCompactMoney(t)}
            </text>
          </g>
        ))}
        <path d={area} fill={`url(#${gid}-fill)`} />
        <path d={line} fill="none" stroke={`url(#${gid}-line)`} strokeWidth="3.5" strokeLinecap="round" />
        {pts.map(([px, py], i) => (
          <g key={i}>
            <text x={px} y={H - 8} textAnchor="middle" className="fill-slate-400 text-[11px] font-medium">
              {data[i]!.label}
            </text>
            <rect
              x={px - 30}
              y={pad.top}
              width={60}
              height={H - pad.top - pad.bottom}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
            {(hover === i || (hover === null && i === pts.length - 1)) && (
              <circle cx={px} cy={py} r={6} fill="#fff" stroke="#ec4899" strokeWidth={3.5} />
            )}
          </g>
        ))}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg"
          style={{ left: `${(pts[hover]![0] / W) * 100}%`, top: `${(pts[hover]![1] / H) * 100}%`, marginTop: -10 }}
        >
          {data[hover]!.label}: {formatMoney(data[hover]!.value)}
        </div>
      )}
    </div>
  );
}

const BAR_COLORS: Record<Stage, string> = {
  lead: "bg-violet-500",
  qualified: "bg-sky-500",
  proposal: "bg-amber-500",
  negotiation: "bg-pink-500",
  won: "bg-emerald-500",
  lost: "bg-slate-300",
};

export function StageBars({ rows }: { rows: { stage: Stage; count: number; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => (
        <li key={r.stage} className="grid grid-cols-[88px_1fr_32px] items-center gap-3 text-sm">
          <span className="font-semibold text-slate-600">{STAGE_META[r.stage].label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <span
              className={cn("block h-full rounded-full transition-all", BAR_COLORS[r.stage])}
              style={{ width: `${(r.count / max) * 100}%` }}
            />
          </span>
          <span className="text-right font-bold text-slate-800">{r.count}</span>
        </li>
      ))}
    </ul>
  );
}
