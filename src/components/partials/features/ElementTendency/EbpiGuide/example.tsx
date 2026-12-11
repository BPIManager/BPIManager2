import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** 説明用の譜面。share は難しさのうち皿が占める割合、weight は eBPI での重み（0 は対象外） */
const CHARTS = [
  { name: "A", share: 80, bpi: 20, weight: 2, className: "bg-bpim-primary/60" },
  { name: "B", share: 40, bpi: 50, weight: 1, className: "bg-bpim-primary/30" },
  { name: "C", share: 10, bpi: 80, weight: 0, className: "bg-bpim-muted/30" },
];

type Chart = (typeof CHARTS)[number];

const ROW = "grid grid-cols-[4rem_minmax(0,1fr)_3rem_3.5rem] items-center gap-2";

/** 譜面ごとの、皿が占める割合と、それで決まる重み */
export function ShareChart() {
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-bpim-surface-2 p-3 text-xs">
      <div className={cn(ROW, "text-bpim-muted")}>
        <span>譜面</span>
        <span>皿の割合</span>
        <span className="text-right">BPI</span>
        <span className="text-right">重み</span>
      </div>
      {CHARTS.map(({ name, share, bpi, weight }) => (
        <div key={name} className={ROW}>
          <span className="font-bold text-bpim-text">譜面{name}</span>
          <span className="flex items-center gap-2">
            <span className="h-3 flex-1 overflow-hidden rounded-sm bg-bpim-overlay">
              <span className="block h-full bg-bpim-primary" style={{ width: `${share}%` }} />
            </span>
            <span className="w-8 text-right font-mono text-bpim-text">{share}%</span>
          </span>
          <span className="text-right font-mono text-bpim-text">{bpi}</span>
          <span className={cn("text-right", weight > 0 ? "font-mono font-bold text-bpim-primary" : "text-bpim-muted")}>{weight > 0 ? `×${weight}` : "対象外"}</span>
        </div>
      ))}
    </div>
  );
}

function AverageBar({ label, note, weightOf }: { label: string; note: ReactNode; weightOf: (chart: Chart) => number }) {
  const used = CHARTS.filter((c) => weightOf(c) > 0);
  const sum = used.reduce((acc, c) => acc + weightOf(c), 0);
  const average = used.reduce((acc, c) => acc + weightOf(c) * c.bpi, 0) / sum;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-end justify-between gap-2">
        <span className="flex flex-col">
          <span className="text-sm font-bold text-bpim-text">{label}</span>
          <span className="text-xs text-bpim-muted">{note}</span>
        </span>
        <span className="font-mono text-xl font-bold text-bpim-text">{average.toFixed(0)}</span>
      </div>
      <div className="flex gap-0.5 overflow-hidden rounded-md">
        {used.map((c) => (
          <span key={c.name} className={cn("flex min-w-0 flex-col items-center py-1.5 text-xs text-bpim-text", c.className)} style={{ flexGrow: weightOf(c), flexBasis: 0 }}>
            <span className="font-bold">譜面{c.name}</span>
            <span className="font-mono">{Math.round((weightOf(c) / sum) * 100)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** 同じスコアでも、曲の数え方で総合 BPI と eBPI が変わることを見せる */
export function AverageComparison() {
  return (
    <div className="flex flex-col gap-4 rounded-lg bg-bpim-surface-2 p-3">
      <AverageBar label="総合BPI" note="どの譜面も同じ重み" weightOf={() => 1} />
      <AverageBar label="皿のeBPI" note="皿の割合が大きい譜面ほど重い" weightOf={(c) => c.weight} />
    </div>
  );
}
