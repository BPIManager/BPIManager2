import type { ReactNode } from "react";
import ScoreDelta, { type ScoreDeltaProps } from "./score-delta";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

export interface StatValueProps {
  label: string;
  value: ReactNode;
  unit?: string;
  change?: ScoreDeltaProps;
  valueClassName?: string;
  help?: ReactNode;
}

export default function StatValue({
  label,
  value,
  unit,
  change,
  valueClassName,
  help,
}: StatValueProps) {
  return (
    <Stack asChild gap="xs">
      <dl className="min-w-0">
        <Inline asChild gap="sm" align="center" wrap>
          <Text as="dt" variant="supporting">
            {label}
            {help}
          </Text>
        </Inline>
        <dd className="flex flex-wrap items-baseline gap-2">
          <Text
            variant="inherit"
            size="xl"
            weight="bold"
            color="text"
            family="mono"
            tabular
            className={valueClassName}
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
