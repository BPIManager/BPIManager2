export interface ComparisonBarsProps {
  title: string;
  firstLabel: string;
  secondLabel: string;
  minimum: number;
  maximum: number;
  rows: readonly { label: string; first: number; second: number }[];
}

export default function ComparisonBars({ title, firstLabel, secondLabel, minimum, maximum, rows }: ComparisonBarsProps) {
  const range = maximum - minimum;
  const width = (value: number) => range > 0 ? Math.min(100, Math.max(0, (value - minimum) / range * 100)) : 0;

  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="text-sm font-bold text-bpim-text">{title}</figcaption>
      <div className="flex flex-wrap gap-3 text-xs text-bpim-muted">
        <span className="flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-sm bg-bpim-primary" />{firstLabel}</span>
        <span className="flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-sm bg-bpim-muted" />{secondLabel}</span>
      </div>
      <ul className="flex flex-col gap-2">
        {rows.map(({ label, first, second }) => (
          <li key={label} className="grid grid-cols-[minmax(4rem,auto)_1fr] items-center gap-2 text-xs text-bpim-text">
            <span>{label}</span>
            <div className="grid grid-cols-[minmax(0,1fr)_3rem] items-center gap-x-2 gap-y-1">
              <div aria-hidden className="h-2 rounded-sm bg-bpim-primary" style={{ width: width(first) + "%" }} />
              <span className="text-right font-mono tabular-nums"><span className="sr-only">{firstLabel} </span>{first}</span>
              <div aria-hidden className="h-2 rounded-sm bg-bpim-muted" style={{ width: width(second) + "%" }} />
              <span className="text-right font-mono tabular-nums"><span className="sr-only">{secondLabel} </span>{second}</span>
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}
