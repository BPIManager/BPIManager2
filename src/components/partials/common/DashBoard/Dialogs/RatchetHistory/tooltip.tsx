import { Rectangle } from "recharts";
import {
  changeTone,
  displayDate,
  formatChange,
  METRIC_DIGITS,
  type ChartPoint,
  type RatchetMetric,
} from "./types";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const K = "dashboard.currentBpi.ratchetHistory";

interface RatchetTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: ChartPoint }>;
  metric: RatchetMetric;
}

export const RatchetTooltip = ({
  active,
  payload,
  metric,
}: RatchetTooltipProps) => {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  const delta = metric === "skill" ? point.skillDelta : point.rawDelta;
  const rows =
    metric === "skill"
      ? [{ label: t(`${K}.latentSkill`), value: point.skill }]
      : [
          { label: t(`${K}.raw`), value: point.raw },
          { label: t(`${K}.ratcheted`), value: point.ratcheted },
        ];

  return (
    <Surface
      display="flex"
      variant="floating"
      padding="sm"
      direction="col"
      gap={1}
      minW={36}
    >
      <Text textStyle="caption" tone="muted">
        {displayDate(point.date)}
      </Text>
      {rows.map((row) => (
        <Flex key={row.label} align="baseline" justify="between" gap={4}>
          <Text textStyle="body" tone="muted">
            {row.label}
          </Text>
          <Text textStyle="heading" numeric tone="default">
            {row.value?.toFixed(METRIC_DIGITS[metric]) ?? "-"}
          </Text>
        </Flex>
      ))}
      {delta !== 0 && (
        <Flex align="baseline" justify="between" gap={4}>
          <Text textStyle="body" tone="muted">
            {t(`${K}.delta`)}
          </Text>
          <Text textStyle="heading" numeric tone={changeTone(delta, metric)}>
            {formatChange(delta, metric)}
          </Text>
        </Flex>
      )}
    </Surface>
  );
};

interface ChangeBarProps {
  payload?: ChartPoint;
  dataKey: "rawDelta" | "skillDelta";
  [key: string]: unknown;
}

/** 前の点からの増減。増えたら上、減ったら下へ伸ばす */
export const ChangeBar = ({ dataKey, ...props }: ChangeBarProps) => {
  const delta = props.payload?.[dataKey] ?? 0;
  if (delta === 0) return null;
  return (
    <Rectangle
      {...props}
      fill={`hsl(var(--bpim-${delta > 0 ? "success" : "danger"}))`}
      radius={1}
    />
  );
};
