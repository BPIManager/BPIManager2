import { Rectangle } from "recharts";

import { cn } from "@/lib/utils";

import {
  SKILL_COLOR,
  ChartPoint,
} from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory/types";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export interface TooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: ChartPoint }>;
  label?: string | number;
  rawLabel: string;
  ratchetedLabel: string;
  rawDeltaLabel: string;
  skillLabel: string;
}

export const RatchetTooltip = ({
  active,
  payload,
  label,
  rawLabel,
  ratchetedLabel,
  rawDeltaLabel,
  skillLabel,
}: TooltipProps) => {
  if (!active || !payload?.length) return null;
  const { raw, ratcheted, rawDelta, skill } = payload[0].payload;
  const gap = raw - ratcheted;

  return (
    <div className="min-w-45 rounded-md border border-bpim-border bg-bpim-surface p-3 shadow-xl">
      <Text
        variant="inherit"
        as="p"
        size="10px"
        weight="bold"
        color="muted"
        marginBottom="md"
      >
        {label}
      </Text>
      <Stack gap="xs">
        <Inline gap="xl" align="center" justify="between">
          <Text variant="inherit" size="xs" weight="bold" color="warning">
            {rawLabel}
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="bold"
            color="warning"
            family="mono"
          >
            {raw.toFixed(2)}
          </Text>
        </Inline>
        {rawDelta !== 0 && (
          <Inline gap="xl" align="center" justify="between">
            <Text variant="caption">{rawDeltaLabel}</Text>
            <Text
              variant="inherit"
              as="span"
              className={cn(
                "font-mono text-xs font-bold",
                rawDelta > 0 ? "text-bpim-success" : "text-bpim-danger",
              )}
            >
              {rawDelta > 0 ? "+" : ""}
              {rawDelta.toFixed(2)}
            </Text>
          </Inline>
        )}
        <Inline gap="xl" align="center" justify="between">
          <Text variant="inherit" size="xs" weight="bold" color="primary">
            {ratchetedLabel}
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="bold"
            color="primary"
            family="mono"
          >
            {ratcheted.toFixed(2)}
          </Text>
        </Inline>
        {gap < 0 && (
          <>
            <div className="my-1 h-px w-full bg-bpim-overlay/60" />
            <Inline gap="xl" align="center" justify="between">
              <Text variant="caption">gap</Text>
              <Text
                variant="inherit"
                size="xs"
                weight="bold"
                color="danger"
                family="mono"
              >
                {gap.toFixed(2)}
              </Text>
            </Inline>
          </>
        )}
        {skill != null && (
          <>
            <div className="my-1 h-px w-full bg-bpim-overlay/60" />
            <Inline gap="xl" align="center" justify="between">
              <Text
                style={{ color: SKILL_COLOR }}
                variant="inherit"
                size="xs"
                weight="bold"
              >
                {skillLabel}
              </Text>
              <Text
                style={{ color: SKILL_COLOR }}
                variant="inherit"
                size="sm"
                weight="bold"
                family="mono"
              >
                {skill.toFixed(3)}
              </Text>
            </Inline>
          </>
        )}
      </Stack>
    </div>
  );
};

export interface RawDeltaBarProps {
  payload?: ChartPoint;
  successColor: string;
  dangerColor: string;
  [key: string]: unknown;
}

export const RawDeltaBar = (props: RawDeltaBarProps) => {
  const { payload, successColor, dangerColor } = props;
  if (!payload || payload.rawDelta === 0) return null;
  const fill = payload.rawDelta > 0 ? successColor : dangerColor;
  return (
    <Rectangle {...props} fill={fill} opacity={0.6} radius={[1, 1, 1, 1]} />
  );
};
