import { BarChart3 } from "lucide-react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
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
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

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
    <div className="w-full">
      <Inline
        height="5"
        overflow="hidden"
        gap="none"
        align="stretch"
        fullWidth
        radius="full"
      >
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
      </Inline>

      <div className="relative mt-2 h-9">
        {BPI_MILESTONES.map(({ bpi, label, color }) => {
          const leftPct = ((bpi - -15) / BPI_SCALE_RANGE) * 100;
          const isRight = leftPct > 85;
          const isLeft = leftPct < 15;
          return (
            <Stack
              key={bpi}
              position="absolute"
              style={{
                left: `${leftPct}%`,
                transform: isRight
                  ? "translateX(-100%)"
                  : isLeft
                    ? "translateX(0%)"
                    : "translateX(-50%)",
              }}
              gap="none"
            >
              <Text
                style={{ color }}
                variant="inherit"
                size="12px"
                weight="bold"
                leading="none"
                family="mono"
              >
                {bpi}
              </Text>
              <Text wrap="nowrap" variant="inherit" size="12px" color="muted">
                {label}
              </Text>
            </Stack>
          );
        })}
      </div>
    </div>
  );
};

const BpiCurveChart = () => {
  const c = useChartColors();
  const { t } = useTranslation();

  return (
    <DashboardCard>
      <Inline gap="none" align="start" justify="between" marginBottom="lg">
        <div>
          <Text
            variant="inherit"
            as="h4"
            size="xs"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            {t("login.bpi.desc.title")}
          </Text>
          <Text
            as="p"
            variant="inherit"
            marginTop="micro"
            size="10px"
            color="muted-soft"
          >
            {t("login.bpi.desc.sub")}
          </Text>
        </div>
      </Inline>

      <div className="h-45">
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
      </div>

      <Inline textSize="10px" gap="xl" align="center" marginTop="md">
        <Inline gap="sm" align="center">
          <div className="h-px w-4 border-t-2 border-dashed border-bpim-muted/60" />
          <Text variant="inherit" color="muted">
            {t("login.bpi.chart.kaiden")}
          </Text>
        </Inline>
        <Inline gap="sm" align="center">
          <div className="h-px w-4 border-t-2 border-dashed border-bpim-warning/70" />
          <Text variant="inherit" color="warning">
            {t("login.bpi.chart.wr")}
          </Text>
        </Inline>
      </Inline>

      <Inline
        textSize="10px"
        gapX="xl"
        gapY="xs"
        wrap
        align="center"
        radius="lg"
        surface="subtle"
        paddingX="lg"
        paddingY="comfortable"
        marginTop="lg"
      >
        <div>
          <Text variant="inherit" color="muted">
            {t("login.bpi.diff.low")}
          </Text>
          <Text variant="inherit" weight="bold" color="text" marginStart="sm">
            +141点
          </Text>
        </div>
        <div className="text-bpim-muted/30">vs</div>
        <div>
          <Text variant="inherit" color="muted">
            {t("login.bpi.diff.high")}
          </Text>
          <Text
            variant="inherit"
            weight="bold"
            color="warning"
            marginStart="sm"
          >
            +3点
          </Text>
        </div>
        <Text
          as="span"
          variant="inherit"
          marginStart="auto"
          size="9px"
          italic
          color="muted-dim"
        >
          {t("login.bpi.exponential")}
        </Text>
      </Inline>
    </DashboardCard>
  );
};

const BpiExplainSection = () => {
  const { t } = useTranslation();

  const BPI_LANDMARKS = [
    { bpi: "0", label: t("login.bpi.landmark.kaiden"), color: "#63B3ED" },
    { bpi: "100", label: t("login.bpi.milestone.wr"), color: "#ff00ff" },
  ];

  return (
    <Stack gap="4xl">
      <Text as="div" variant="inherit" align="center">
        <Text
          as="span"
          variant="inherit"
          size="xs"
          weight="bold"
          transform="uppercase"
          tracking="display"
          color="primary"
        >
          {t("login.bpi.visualize")}
        </Text>
        <Text
          mdSize="3xl"
          variant="inherit"
          as="h2"
          size="2xl"
          weight="bold"
          color="text"
          marginTop="md"
        >
          {t("login.bpi.title")}
        </Text>
      </Text>

      <BpiScaleBar />

      <Grid gap="4xl" align="start" columns={1} lgColumns={5} lgGap="6xl">
        <Stack lgColumnSpan={2} gap="2xl">
          <Inline gap="lg" align="center">
            <Inline
              background="primary-soft"
              foreground="primary"
              gap="none"
              align="center"
              justify="center"
              noShrink
              radius="lg"
              padding="comfortable"
            >
              <BarChart3 className="h-5 w-5" />
            </Inline>
            <Text
              variant="inherit"
              as="h3"
              size="lg"
              weight="bold"
              color="text"
            >
              BPI (Beat Power Indicator)
            </Text>
          </Inline>
          <Text as="p" variant="muted" leading="relaxed">
            {t("login.bpi.explain.p1")}
          </Text>
          <Text as="p" variant="muted" leading="relaxed">
            {t("login.bpi.explain.p2")}
          </Text>

          <Grid gap="md" columns={2}>
            {BPI_LANDMARKS.map(({ bpi, label, color }) => (
              <Inline
                key={bpi}
                gap="md"
                align="center"
                radius="lg"
                border="default"
                surface="base"
                paddingX="lg"
                paddingY="md"
              >
                <Text
                  style={{ color }}
                  variant="inherit"
                  size="sm"
                  weight="bold"
                  family="mono"
                  noShrink
                >
                  {bpi}
                </Text>
                <Text variant="field-hint" leading="tight">
                  {label}
                </Text>
              </Inline>
            ))}
          </Grid>
        </Stack>

        <div className="lg:col-span-3">
          <BpiCurveChart />
        </div>
      </Grid>
    </Stack>
  );
};

export default BpiExplainSection;
