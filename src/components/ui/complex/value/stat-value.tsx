import ScoreDelta, { type ScoreDeltaProps } from "./score-delta";

export interface StatValueProps {
  label: string;
  value: string;
  unit?: string;
  change?: ScoreDeltaProps;
}

export default function StatValue({ label, value, unit, change }: StatValueProps) {
  return (
    <dl className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs text-bpim-muted">{label}</dt>
      <dd className="flex flex-wrap items-baseline gap-2">
        <span className="font-mono text-xl font-bold tabular-nums text-bpim-text">{value}</span>
        {unit && <span className="text-xs text-bpim-muted">{unit}</span>}
        {change && <ScoreDelta {...change} />}
      </dd>
    </dl>
  );
}
