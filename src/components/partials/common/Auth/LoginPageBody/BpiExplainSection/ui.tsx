import { BarChart3 } from "lucide-react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const AA_BPI_DATA = [
  { bpi: 0, score: 3240 },
  { bpi: 10, score: 3381 },
  { bpi: 20, score: 3475 },
  { bpi: 30, score: 3539 },
  { bpi: 40, score: 3581 },
  { bpi: 50, score: 3610 },
  { bpi: 60, score: 3629 },
  { bpi: 70, score: 3642 },
  { bpi: 80, score: 3651 },
  { bpi: 90, score: 3657 },
  { bpi: 100, score: 3660 },
];

const BPI_SCALE_RANGE = 115;

const BPI_SEGMENTS = [
  { from: -15, to: 0 },
  ...Array.from({ length: 10 }, (_, i) => ({ from: i * 10, to: (i + 1) * 10 })),
];

const BpiScaleBar = () => {
  const { t } = useTranslation();

  const BPI_MILESTONES = [
    { bpi: -15, label: "", color: "#718096" },
    { bpi: 0, label: t("login.bpi.milestone.kaiden"), color: "#63B3ED" },
    { bpi: 50, label: t("login.bpi.milestone.top50"), color: "#48BB78" },
    { bpi: 100, label: t("login.bpi.milestone.wr"), color: "#ff00ff" },
  ];

  return (
    <Flex direction="col" gap={2} w="full">
      <Swatch paint="data" display="flex" h={5} w="full" overflow="hidden">
        {BPI_SEGMENTS.map(({ from, to }, i) => {
          const width = ((to - from) / BPI_SCALE_RANGE) * 100;
          const midBpi = (from + to) / 2;
          const color = from < 0 ? "#4A5568" : getBpiColorStyle(midBpi).bg;
          return (
            <div
              key={i}
              style={{ width: `${width}%`, backgroundColor: color }}
            />
          );
        })}
      </Swatch>

      <Box position="relative" h={9}>
        {BPI_MILESTONES.map(({ bpi, label, color }) => {
          const leftPct = ((bpi - -15) / BPI_SCALE_RANGE) * 100;
          const isRight = leftPct > 85;
          const isLeft = leftPct < 15;
          return (
            <Flex
              key={bpi}
              position="absolute"
              direction="col"
              style={{
                left: `${leftPct}%`,
                transform: isRight
                  ? "translateX(-100%)"
                  : isLeft
                    ? "translateX(0%)"
                    : "translateX(-50%)",
              }}
            >
              <Text textStyle="bodyStrong" numeric style={{ color }}>
                {bpi}
              </Text>
              <Text whitespace="nowrap" textStyle="body" tone="muted">
                {label}
              </Text>
            </Flex>
          );
        })}
      </Box>
    </Flex>
  );
};

const BpiCurveChart = () => {
  const c = useChartColors();
  const { t } = useTranslation();

  return (
    <DashCard gap={3}>
      <Flex align="start" justify="between">
        <Flex direction="col" gap={0.5}>
          <Text as="h4" textStyle="bodyStrong" tone="muted">
            {t("login.bpi.desc.title")}
          </Text>
          <Text as="p" textStyle="caption" tone="muted">
            {t("login.bpi.desc.sub")}
          </Text>
        </Flex>
      </Flex>

      <Box h={45}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={AA_BPI_DATA}
            margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={c.grid}
              vertical={false}
            />
            <XAxis
              dataKey="bpi"
              stroke={c.muted}
              fontSize={9}
              tickLine={false}
              axisLine={false}
              label={{
                value: "BPI",
                position: "insideBottomRight",
                offset: -4,
                fontSize: 9,
                fill: c.muted,
              }}
            />
            <YAxis
              domain={[3220, 3670]}
              stroke={c.muted}
              fontSize={9}
              tickLine={false}
              axisLine={false}
            />
            <ReferenceLine
              y={3240}
              stroke={c.muted}
              strokeDasharray="4 4"
              strokeOpacity={0.6}
            />
            <ReferenceLine
              y={3660}
              stroke={c.warning}
              strokeDasharray="4 4"
              strokeOpacity={0.7}
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke={c.primary}
              strokeWidth={2.5}
              dot={(props) => {
                const color = getBpiColorStyle(props.payload.bpi as number).bg;
                return (
                  <circle
                    key={props.index}
                    cx={props.cx}
                    cy={props.cy}
                    r={3.5}
                    fill={color}
                    stroke={c.surface}
                    strokeWidth={1}
                  />
                );
              }}
              activeDot={{
                r: 4,
                fill: c.surface,
                stroke: c.primary,
                strokeWidth: 2,
              }}
              isAnimationActive
              animationDuration={1200}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>

      <Flex align="center" gap={4} textStyle="caption">
        <Flex align="center" gap={1.5}>
          <Box
            h="px"
            w={4}
            borderT={2}
            borderStyle="dashed"
            borderColor="bpim-muted/60"
          />
          <Text tone="muted">{t("login.bpi.chart.kaiden")}</Text>
        </Flex>
        <Flex align="center" gap={1.5}>
          <Box
            h="px"
            w={4}
            borderT={2}
            borderStyle="dashed"
            borderColor="bpim-warning/70"
          />
          <Text tone="warning">{t("login.bpi.chart.wr")}</Text>
        </Flex>
      </Flex>

      <Surface
        display="flex"
        variant="tint"
        padding="sm"
        wrap="wrap"
        align="center"
        gapX={4}
        gapY={1}
        textStyle="caption"
      >
        <Flex align="baseline" gap={1.5}>
          <Text tone="muted">{t("login.bpi.diff.low")}</Text>
          <Text textStyle="strong" tone="default">
            +141点
          </Text>
        </Flex>
        <Box tone="subtle">vs</Box>
        <Flex align="baseline" gap={1.5}>
          <Text tone="muted">{t("login.bpi.diff.high")}</Text>
          <Text textStyle="strong" tone="warning">
            +3点
          </Text>
        </Flex>
        <Text ml="auto" textStyle="caption" tone="subtle" italic>
          {t("login.bpi.exponential")}
        </Text>
      </Surface>
    </DashCard>
  );
};

const BpiExplainSection = () => {
  const { t } = useTranslation();

  const BPI_LANDMARKS = [
    { bpi: "0", label: t("login.bpi.landmark.kaiden"), color: "#63B3ED" },
    { bpi: "100", label: t("login.bpi.milestone.wr"), color: "#ff00ff" },
  ];

  return (
    <Flex direction="col" gap={8}>
      <Flex direction="col" gap={2} textAlign="center">
        <Text textStyle="bodyStrong" tone="primary">
          {t("login.bpi.visualize")}
        </Text>
        <Text as="h2" textStyle="display" tone="default">
          {t("login.bpi.title")}
        </Text>
      </Flex>

      <BpiScaleBar />

      <Grid cols={{ base: 1, lg: 5 }} align="start" gap={{ base: 8, lg: 8 }}>
        <Flex direction="col" gap={4} colSpan={{ lg: 2 }}>
          <Flex align="center" gap={3}>
            <Surface
              display="flex"
              variant="accent"
              padding="md"
              shrink={0}
              align="center"
              justify="center"
              tone="primary"
            >
              <Box as={BarChart3} h={5} w={5} />
            </Surface>
            <Text as="h3" textStyle="title" tone="default">
              BPI (Beat Power Indicator)
            </Text>
          </Flex>
          <Text as="p" textStyle="lead" prose tone="muted">
            {t("login.bpi.explain.p1")}
          </Text>
          <Text as="p" textStyle="lead" prose tone="muted">
            {t("login.bpi.explain.p2")}
          </Text>

          <Grid cols={2} gap={2}>
            {BPI_LANDMARKS.map(({ bpi, label, color }) => (
              <Surface
                display="flex"
                padding="sm"
                key={bpi}
                align="center"
                gap={2}
              >
                <Text shrink={0} textStyle="heading" numeric style={{ color }}>
                  {bpi}
                </Text>
                <Text textStyle="body" tone="muted">
                  {label}
                </Text>
              </Surface>
            ))}
          </Grid>
        </Flex>

        <Box colSpan={{ lg: 3 }}>
          <BpiCurveChart />
        </Box>
      </Grid>
    </Flex>
  );
};

export default BpiExplainSection;
