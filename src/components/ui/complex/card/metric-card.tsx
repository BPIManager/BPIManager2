import CardHeading, { type CardHeadingProps } from "./card-heading";
import StatValue, {
  type StatValueProps,
} from "@/components/ui/complex/value/stat-value";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

export interface MetricCardProps {
  heading?: CardHeadingProps;
  metrics: readonly StatValueProps[];
}

export default function MetricCard({ heading, metrics }: MetricCardProps) {
  return (
    <Stack asChild gap="xl">
      <section className="rounded-2xl border border-bpim-border bg-bpim-surface p-4">
        {heading && <CardHeading {...heading} />}
        <Inline gap="xl" wrap align="stretch">
          {metrics.map((metric) => (
            <StatValue key={metric.label} {...metric} />
          ))}
        </Inline>
      </section>
    </Stack>
  );
}
