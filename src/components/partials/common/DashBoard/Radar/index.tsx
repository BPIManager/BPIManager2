import WhenVisible from "@/components/ui/complex/media/when-visible/when-visible";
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
import { useChartColors } from "@/hooks/common/useChartColors";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import { Badge } from "@/components/ui/badge";

const RadarDefs = ({
  idPrefix,
  primaryColor,
  warningColor,
}: {
  /** 同じ画面に複数のレーダーがあっても、塗りを取り違えないための接頭辞 */
  idPrefix: string;
  primaryColor: string;
  warningColor: string;
}) => (
  <svg style={{ height: 0, width: 0, position: "absolute" }} aria-hidden="true">
    <defs>
      <radialGradient
        id={`${idPrefix}-radarMeGradient`}
        cx="50%"
        cy="50%"
        r="50%"
      >
        <stop offset="0%" stopColor={primaryColor} stopOpacity={0.45} />
        <stop offset="100%" stopColor={primaryColor} stopOpacity={0.75} />
      </radialGradient>
      <radialGradient
        id={`${idPrefix}-radarRivalGradient`}
        cx="50%"
        cy="50%"
        r="50%"
      >
        <stop offset="0%" stopColor={warningColor} stopOpacity={0.1} />
        <stop offset="100%" stopColor={warningColor} stopOpacity={0.5} />
      </radialGradient>

      <radialGradient id={`${idPrefix}-dotMeMax`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="white" stopOpacity={1} />
        <stop offset="100%" stopColor={primaryColor} stopOpacity={1} />
      </radialGradient>
      <radialGradient id={`${idPrefix}-dotRivalMax`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="white" stopOpacity={1} />
        <stop offset="100%" stopColor={warningColor} stopOpacity={1} />
      </radialGradient>
    </defs>
  </svg>
);

interface CustomDotProps {
  cx?: number;
  cy?: number;
  payload?: { isMeMax?: boolean; isRivalMax?: boolean };
  dataKey?: string;
  r?: number;
  idPrefix: string;
  primaryColor: string;
  warningColor: string;
}

const CustomDot = (props: CustomDotProps) => {
  const {
    cx,
    cy,
    payload,
    dataKey,
    r = 2,
    idPrefix,
    primaryColor,
    warningColor,
  } = props;
  if (!payload) return null;
  const isMe = dataKey === "value";
  const isMax = isMe ? payload.isMeMax : payload.isRivalMax;
  const color = isMe ? primaryColor : warningColor;
  const grad = isMe
    ? `url(#${idPrefix}-dotMeMax)`
    : `url(#${idPrefix}-dotRivalMax)`;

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
    <Surface variant="floating" padding="md" minW={40}>
      <Flex direction="col" gap={1}>
        <Text as="p" textStyle="bodyStrong" tone="default">
          {data.category}
        </Text>
        <Swatch paint="track" shape="square" h="px" w="full" />

        <Flex align="center" justify="between">
          <Flex align="center" gap={2}>
            <Swatch paint="primary" h={2} w={2} />
            <Text textStyle="bodyStrong" tone="primary">
              {labels?.me ?? "YOU"}
            </Text>
          </Flex>
          <Flex align="center" gap={1}>
            <Text textStyle="bodyStrong" numeric tone="default">
              {meVal.toFixed(digits)}
            </Text>
            {data.isMeMax && <Badge size="sm">BEST</Badge>}
          </Flex>
        </Flex>

        {hasRival && (
          <>
            <Flex align="center" justify="between">
              <Flex align="center" gap={2}>
                <Swatch paint="warning" h={2} w={2} />
                <Text textStyle="bodyStrong" tone="warning">
                  {labels?.rival ?? "RIVAL"}
                </Text>
              </Flex>
              <Flex align="center" gap={1}>
                <Text textStyle="bodyStrong" numeric tone="default">
                  {rivalVal.toFixed(digits)}
                </Text>
                {data.isRivalMax && (
                  <Surface
                    as="span"
                    variant="warning"
                    padding="xs"
                    textStyle="label"
                    tone="inverse"
                  >
                    BEST
                  </Surface>
                )}
              </Flex>
            </Flex>

            <Surface
              variant={meVal >= rivalVal ? "success" : "danger"}
              display="flex"
              mt={1}
              w="full"
              justify="center"
              padY="xs"
            >
              <Text
                as="p"
                textStyle="label"
                tone={meVal >= rivalVal ? "success" : "danger"}
              >
                {labels?.growth
                  ? `${meVal >= rivalVal ? "+" : ""}${(meVal - rivalVal).toFixed(digits)}`
                  : meVal >= rivalVal
                    ? `WIN (+${(meVal - rivalVal).toFixed(2)})`
                    : `LOSE (${(meVal - rivalVal).toFixed(2)})`}
              </Text>
            </Surface>
          </>
        )}
      </Flex>
    </Surface>
  );
};

type RadarValue = number | { totalBpi: number } | undefined;
type RadarInput = Record<string, RadarValue>;

interface RadarChartProps {
  data: RadarInput;
  rivalData?: RadarInput;
  isMini?: boolean;
  /** isMini 時のチャート高さ (px)。未指定時は 150 */
  miniHeight?: number;
  /** isMini でもツールチップを表示する */
  showTooltip?: boolean;
  /** rivalData のみ黄色で表示し、自分のレーダー（青）を描画しない */
  rivalOnly?: boolean;
  /** ツールチップ・系列の表示名（未指定は YOU / RIVAL） */
  labels?: RadarSeriesLabels;
  /** 表示範囲の上書き（未指定は値から自動算出） */
  domain?: [number, number];
}

const RadarSectionChart = ({
  data,
  rivalData,
  isMini = false,
  miniHeight = 150,
  showTooltip = false,
  rivalOnly = false,
  labels,
  domain: domainOverride,
}: RadarChartProps) => {
  const c = useChartColors();
  const idPrefix = useId();

  const chartData = useMemo(() => {
    const categories =
      rivalOnly && rivalData ? Object.keys(rivalData) : Object.keys(data);

    const getBpiValue = (obj: RadarInput, key: string): number => {
      const val = obj[key] ?? obj[key.toUpperCase()];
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
  }, [data, rivalData, rivalOnly]);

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

  return (
    <Box
      position="relative"
      w="full"
      overflow="visible"
      h={isMini ? undefined : { base: 60, md: 82.5 }}
      style={isMini ? { height: miniHeight } : undefined}
    >
      <RadarDefs
        idPrefix={idPrefix}
        primaryColor="hsl(var(--bpim-primary))"
        warningColor={c.warning}
      />
      <WhenVisible>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
            <PolarGrid stroke={`${c.grid}`} />
            {!isMini && (
              <PolarAngleAxis
                dataKey="category"
                tick={{ fill: c.muted, fontSize: 11, fontWeight: "bold" }}
              />
            )}
            <PolarRadiusAxis domain={domain} tick={false} axisLine={false} />

            {(!isMini || showTooltip) && (
              <Tooltip
                content={<RadarCustomTooltip labels={labels} />}
                cursor={false}
              />
            )}

            {!rivalOnly && (
              <Radar
                name={labels?.me ?? "YOU"}
                dataKey="value"
                stroke="hsl(var(--bpim-primary))"
                strokeWidth={2.5}
                fill={`url(#${idPrefix}-radarMeGradient)`}
                fillOpacity={1}
                dot={
                  <CustomDot
                    idPrefix={idPrefix}
                    primaryColor="hsl(var(--bpim-primary))"
                    warningColor={c.warning}
                  />
                }
                isAnimationActive={!isMini}
              />
            )}

            {rivalData && (
              <Radar
                name={labels?.rival ?? "RIVAL"}
                dataKey="rivalValue"
                stroke={c.warning}
                strokeWidth={1.5}
                fill={`url(#${idPrefix}-radarRivalGradient)`}
                fillOpacity={0.6}
                dot={
                  <CustomDot
                    idPrefix={idPrefix}
                    primaryColor="hsl(var(--bpim-primary))"
                    warningColor={c.warning}
                  />
                }
                isAnimationActive={!isMini}
              />
            )}
          </RadarChart>
        </ResponsiveContainer>
      </WhenVisible>
    </Box>
  );
};

export default RadarSectionChart;
