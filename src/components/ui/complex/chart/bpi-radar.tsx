import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  PolarRadiusAxis,
  Tooltip,
} from "recharts";
import { useId, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useChartColors } from "@/hooks/common/useChartColors";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const RadarDefs = ({
  primaryColor,
  warningColor,
  id,
}: {
  id: string;
  primaryColor: string;
  warningColor: string;
}) => (
  <svg style={{ height: 0, width: 0, position: "absolute" }} aria-hidden="true">
    <defs>
      <radialGradient id={`${id}-radarMeGradient`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={primaryColor} stopOpacity={0.1} />
        <stop offset="100%" stopColor={primaryColor} stopOpacity={0.5} />
      </radialGradient>
      <radialGradient id={`${id}-radarRivalGradient`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={warningColor} stopOpacity={0.1} />
        <stop offset="100%" stopColor={warningColor} stopOpacity={0.5} />
      </radialGradient>

      <radialGradient id={`${id}-dotMeMax`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="white" stopOpacity={1} />
        <stop offset="100%" stopColor={primaryColor} stopOpacity={1} />
      </radialGradient>
      <radialGradient id={`${id}-dotRivalMax`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="white" stopOpacity={1} />
        <stop offset="100%" stopColor={warningColor} stopOpacity={1} />
      </radialGradient>
    </defs>
  </svg>
);

interface CustomDotProps {
  id: string;
  cx?: number;
  cy?: number;
  payload?: { isMeMax?: boolean; isRivalMax?: boolean };
  dataKey?: string;
  r?: number;
  primaryColor: string;
  warningColor: string;
}

const CustomDot = (props: CustomDotProps) => {
  const { cx, cy, payload, dataKey, r = 2, primaryColor, warningColor } = props;
  if (!payload) return null;
  const isMe = dataKey === "value";
  const isMax = isMe ? payload.isMeMax : payload.isRivalMax;
  const color = isMe ? primaryColor : warningColor;
  const grad = `url(#${props.id}-${isMe ? "dotMeMax" : "dotRivalMax"})`;

  if (isMax) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={r + 3} fill={color} fillOpacity={0.3} />
        <circle
          cx={cx}
          cy={cy}
          r={r + 0.5}
          fill={grad}
          stroke="white"
          strokeWidth={1}
        />
      </g>
    );
  }
  return <circle cx={cx} cy={cy} r={2} fill={color} fillOpacity={0.6} />;
};

interface RadarTooltipPayloadEntry {
  payload: {
    category: string;
    value: number;
    rivalValue?: number;
    isMeMax?: boolean;
    isRivalMax?: boolean;
  };
}

/** 系列名の差し替え。growth 時は rival 系列を「比較元」とみなし勝敗ではなく差分を表示する */
export interface RadarSeriesLabels {
  me: string;
  rival: string;
  growth?: boolean;
  /** ツールチップに出す数値の小数桁数（既定 2） */
  digits?: number;
}

interface RadarCustomTooltipProps {
  active?: boolean;
  payload?: RadarTooltipPayloadEntry[];
  labels?: RadarSeriesLabels;
}

const RadarCustomTooltip = ({
  active,
  payload,
  labels,
}: RadarCustomTooltipProps) => {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  const meVal = data.value;
  const rivalVal = data.rivalValue;
  const digits = labels?.digits ?? 2;
  const hasRival = rivalVal !== undefined;

  return (
    <div className="min-w-40 rounded-md border border-bpim-border bg-bpim-surface p-3 shadow-xl">
      <Stack gap="xs">
        <Text
          variant="inherit"
          as="p"
          size="xs"
          weight="bold"
          color="text"
          transform="uppercase"
        >
          {data.category}
        </Text>
        <div className="my-1 h-px w-full bg-bpim-overlay/60" />

        <Inline gap="none" align="center" justify="between">
          <Inline gap="md" align="center">
            <div className="h-2 w-2 rounded-full bg-bpim-primary" />
            <Text variant="inherit" size="xs" weight="bold" color="primary">
              {labels?.me ?? "YOU"}
            </Text>
          </Inline>
          <Inline gap="xs" align="center">
            <Text variant="strong-small" family="mono">
              {meVal.toFixed(digits)}
            </Text>
            {data.isMeMax && (
              <Text
                paddingX="xs"
                paddingY="micro"
                className="rounded bg-bpim-primary"
                variant="inherit"
                size="8px"
                weight="bold"
                color="background"
              >
                BEST
              </Text>
            )}
          </Inline>
        </Inline>

        {hasRival && (
          <>
            <Inline gap="none" align="center" justify="between">
              <Inline gap="md" align="center">
                <div className="h-2 w-2 rounded-full bg-bpim-warning" />
                <Text variant="inherit" size="xs" weight="bold" color="warning">
                  {labels?.rival ?? "RIVAL"}
                </Text>
              </Inline>
              <Inline gap="xs" align="center">
                <Text variant="strong-small" family="mono">
                  {rivalVal.toFixed(digits)}
                </Text>
                {data.isRivalMax && (
                  <Text
                    paddingX="xs"
                    paddingY="micro"
                    className="rounded bg-bpim-warning"
                    variant="inherit"
                    size="8px"
                    weight="bold"
                    color="background"
                  >
                    BEST
                  </Text>
                )}
              </Inline>
            </Inline>

            <div
              className={cn(
                "mt-1 flex w-full justify-center rounded-sm py-0.5",
                meVal >= rivalVal ? "bg-bpim-success/20" : "bg-bpim-danger/20",
              )}
            >
              <Text
                variant="inherit"
                as="p"
                className={cn(
                  "text-[9px] font-bold",
                  meVal >= rivalVal ? "text-bpim-success" : "text-bpim-danger",
                )}
              >
                {labels?.growth
                  ? `${meVal >= rivalVal ? "+" : ""}${(meVal - rivalVal).toFixed(digits)}`
                  : meVal >= rivalVal
                    ? `WIN (+${(meVal - rivalVal).toFixed(2)})`
                    : `LOSE (${(meVal - rivalVal).toFixed(2)})`}
              </Text>
            </div>
          </>
        )}
      </Stack>
    </div>
  );
};

type RadarValue = number | { totalBpi: number } | undefined;
type RadarInput = Record<string, RadarValue>;

export interface BpiRadarProps {
  data: RadarInput;
  rivalData?: RadarInput;
  /** rivalData のみ黄色で表示し、自分のレーダー（青）を描画しない */
  rivalOnly?: boolean;
  /** ツールチップ・系列の表示名（未指定は YOU / RIVAL） */
  labels?: RadarSeriesLabels;
  /** 表示範囲の上書き（未指定は値から自動算出） */
  domain?: [number, number];
}

export const BpiRadarPlot = ({
  data,
  rivalData,
  compact = false,
  rivalOnly = false,
  labels,
  domain: domainOverride,
}: BpiRadarProps & { compact?: boolean }) => {
  const c = useChartColors();
  const id = useId();

  const chartData = useMemo(() => {
    const categories = Array.from(
      new Set([
        ...Object.keys(data).map((key) => key.toUpperCase()),
        ...Object.keys(rivalData ?? {}).map((key) => key.toUpperCase()),
      ]),
    );

    const getBpiValue = (obj: RadarInput, key: string): number => {
      const val = obj[key] ?? obj[key.toUpperCase()] ?? obj[key.toLowerCase()];
      if (typeof val === "number") return val;
      if (val && typeof val === "object" && "totalBpi" in val)
        return val.totalBpi;
      return -15;
    };

    const floor = -15;

    const raw = categories.map((key) => ({
      category: key.toUpperCase(),
      value: Math.max(getBpiValue(data, key), floor),
      rivalValue: rivalData
        ? Math.max(getBpiValue(rivalData, key), floor)
        : undefined,
    }));

    const meMax = Math.max(...raw.map((d) => d.value));
    const rivalMax = rivalData
      ? Math.max(...raw.map((d) => d.rivalValue ?? floor))
      : floor;

    return raw.map((d) => ({
      ...d,
      isMeMax: d.value === meMax && meMax > floor,
      isRivalMax: rivalData && d.rivalValue === rivalMax && rivalMax > floor,
    }));
  }, [data, rivalData]);

  const domain = useMemo(() => {
    if (domainOverride) return domainOverride;
    const allValues = chartData.flatMap((d) =>
      rivalOnly
        ? [d.rivalValue].filter((v) => v !== undefined)
        : [d.value, d.rivalValue].filter((v) => v !== undefined),
    ) as number[];
    const min = Math.min(...allValues);
    const max = Math.max(...allValues);
    const range = Math.max(max - min, 10);
    const padding = range * 0.2;
    return [Math.floor(min - padding), Math.ceil(max + padding)];
  }, [chartData, rivalOnly, domainOverride]);

  if (!chartData.length) return null;

  return (
    <div className="relative h-full w-full overflow-clip">
      <RadarDefs id={id} primaryColor={c.primary} warningColor={c.warning} />
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart
          cx="50%"
          cy="50%"
          outerRadius={compact ? "86%" : "66%"}
          data={chartData}
          accessibilityLayer={!compact}
        >
          <PolarGrid stroke={`${c.grid}`} />
          {!compact && (
            <PolarAngleAxis
              dataKey="category"
              tick={{ fill: c.muted, fontSize: 10, fontWeight: "bold" }}
            />
          )}
          <PolarRadiusAxis domain={domain} tick={false} axisLine={false} />

          {!compact && (
            <Tooltip
              content={<RadarCustomTooltip labels={labels} />}
              cursor={false}
              isAnimationActive={false}
            />
          )}

          {!rivalOnly && (
            <Radar
              name={labels?.me ?? "YOU"}
              dataKey="value"
              stroke={c.primary}
              strokeWidth={1.5}
              fill={`url(#${id}-radarMeGradient)`}
              fillOpacity={1}
              dot={
                <CustomDot
                  id={id}
                  primaryColor={c.primary}
                  warningColor={c.warning}
                />
              }
              isAnimationActive={!compact}
            />
          )}

          {rivalData && (
            <Radar
              name={labels?.rival ?? "RIVAL"}
              dataKey="rivalValue"
              stroke={c.warning}
              strokeWidth={1.5}
              fill={`url(#${id}-radarRivalGradient)`}
              fillOpacity={0.6}
              dot={
                <CustomDot
                  id={id}
                  primaryColor={c.primary}
                  warningColor={c.warning}
                />
              }
              isAnimationActive={!compact}
            />
          )}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default function BpiRadar({ className, ...props }: BpiRadarProps & { className?: string }) {
  return (
    <figure aria-label="BPI レーダー" className={cn("h-80 w-full min-w-0", className)}>
      <BpiRadarPlot {...props} />
    </figure>
  );
}
