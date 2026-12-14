import CardHeading, { type CardHeadingProps } from "./card-heading";
import StatValue, { type StatValueProps } from "@/components/ui/complex/value/stat-value";

export interface MetricCardProps {
  heading: CardHeadingProps;
  metrics: readonly StatValueProps[];
}

export default function MetricCard({ heading, metrics }: MetricCardProps) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-bpim-border bg-bpim-surface p-4">
      <CardHeading {...heading} />
      <div className="flex flex-wrap gap-4">
        {metrics.map((metric) => <StatValue key={metric.label} {...metric} />)}
      </div>
    </section>
  );
}
