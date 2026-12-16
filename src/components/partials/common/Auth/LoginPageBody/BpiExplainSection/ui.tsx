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
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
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
    <Box w="full">
      <Flex h={5} w="full" overflow="hidden" rounded="full">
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
      </Flex>

      <Box position="relative" mt={2} h={9}>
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
              <Text
                fontFamily="mono"
                fontSize="xs"
                fontWeight="bold"
                leading="none"
                style={{ color }}
              >
                {bpi}
              </Text>
              <Text whitespace="nowrap" fontSize="xs" color="bpim-muted">
                {label}
              </Text>
            </Flex>
          );
        })}
      </Box>
    </Box>
  );
};

const BpiCurveChart = () => {
  const c = useChartColors();
  const { t } = useTranslation();

  return (
    <DashCard>
      <Flex mb={3} align="start" justify="between">
        <div>
          <Text as="h4" fontSize="xs" fontWeight="bold" color="bpim-muted">
            {t("login.bpi.desc.title")}
          </Text>
          <Text as="p" mt={0.5} fontSize="2xs" color="bpim-muted/60">
            {t("login.bpi.desc.sub")}
          </Text>
        </div>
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

      <Flex mt={2} align="center" gap={4} fontSize="2xs">
        <Flex align="center" gap={1.5}>
          <Box
            h="px"
            w={4}
            borderT={2}
            borderStyle="dashed"
            borderColor="bpim-muted/60"
          />
          <Text color="bpim-muted">{t("login.bpi.chart.kaiden")}</Text>
        </Flex>
        <Flex align="center" gap={1.5}>
          <Box
            h="px"
            w={4}
            borderT={2}
            borderStyle="dashed"
            borderColor="bpim-warning/70"
          />
          <Text color="bpim-warning">{t("login.bpi.chart.wr")}</Text>
        </Flex>
      </Flex>

      <Flex
        mt={3}
        wrap="wrap"
        align="center"
        gapX={4}
        gapY={1}
        rounded="lg"
        bg="bpim-surface-2/60"
        px={3}
        py={2.5}
        fontSize="2xs"
      >
        <div>
          <Text color="bpim-muted">{t("login.bpi.diff.low")}</Text>
          <Text ml={1.5} fontWeight="bold" color="bpim-text">
            +141点
          </Text>
        </div>
        <Box color="bpim-muted/30">vs</Box>
        <div>
          <Text color="bpim-muted">{t("login.bpi.diff.high")}</Text>
          <Text ml={1.5} fontWeight="bold" color="bpim-warning">
            +3点
          </Text>
        </div>
        <Text ml="auto" fontSize="2xs" italic color="bpim-muted/50">
          {t("login.bpi.exponential")}
        </Text>
      </Flex>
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
      <Box textAlign="center">
        <Text fontSize="xs" fontWeight="bold" color="bpim-primary">
          {t("login.bpi.visualize")}
        </Text>
        <Text
          as="h2"
          mt={2}
          fontSize={{ base: "2xl", md: "3xl" }}
          fontWeight="bold"
          color="bpim-text"
        >
          {t("login.bpi.title")}
        </Text>
      </Box>

      <BpiScaleBar />

      <Grid cols={{ base: 1, lg: 5 }} align="start" gap={{ base: 8, lg: 12 }}>
        <Flex direction="col" gap={5} colSpan={{ lg: 2 }}>
          <Flex align="center" gap={3}>
            <Flex
              shrink={0}
              align="center"
              justify="center"
              rounded="lg"
              bg="bpim-primary/10"
              p={2.5}
              color="bpim-primary"
            >
              <Box as={BarChart3} h={5} w={5} />
            </Flex>
            <Text as="h3" fontSize="lg" fontWeight="bold" color="bpim-text">
              BPI (Beat Power Indicator)
            </Text>
          </Flex>
          <Text as="p" fontSize="sm" leading="relaxed" color="bpim-muted">
            {t("login.bpi.explain.p1")}
          </Text>
          <Text as="p" fontSize="sm" leading="relaxed" color="bpim-muted">
            {t("login.bpi.explain.p2")}
          </Text>

          <Grid cols={2} gap={2}>
            {BPI_LANDMARKS.map(({ bpi, label, color }) => (
              <Flex
                key={bpi}
                align="center"
                gap={2}
                rounded="lg"
                border
                borderColor="bpim-border"
                bg="bpim-surface"
                px={3}
                py={2}
              >
                <Text
                  shrink={0}
                  fontFamily="mono"
                  fontSize="sm"
                  fontWeight="bold"
                  style={{ color }}
                >
                  {bpi}
                </Text>
                <Text fontSize="xs" leading="tight" color="bpim-muted">
                  {label}
                </Text>
              </Flex>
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
