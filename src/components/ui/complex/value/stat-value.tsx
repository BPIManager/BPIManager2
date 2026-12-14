import ScoreDelta, { type ScoreDeltaProps } from "./score-delta";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";
import { cn } from "@/lib/utils";

export interface StatValueProps {
  label: string;
  value: string;
  unit?: string;
  change?: ScoreDeltaProps;
  valueClassName?: string;
}

export default function StatValue({
  label,
  value,
  unit,
  change,
  valueClassName,
}: StatValueProps) {
  return (
    <Stack asChild gap="xs">
      <dl className="min-w-0">
        <Text as="dt" variant="inherit" size="xs" color="muted">
          {label}
        </Text>
        <dd className="flex flex-wrap items-baseline gap-2">
          <Text
            variant="inherit"
            size="xl"
            weight="bold"
            color="text"
            family="mono"
            tabular
            className={cn(valueClassName)}
          >
            {value}
          </Text>
          {unit && <Text variant="supporting">{unit}</Text>}
          {change && <ScoreDelta {...change} />}
        </dd>
      </dl>
    </Stack>
  );
}
