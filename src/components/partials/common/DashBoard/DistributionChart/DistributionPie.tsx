import {
  PieChart,
  Pie,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import type { ChartData } from "@/types/ui/chart";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const PieTooltipContent = ({
  active,
  payload,
  total,
  getAction,
}: {
  active?: boolean;
  payload?: { name: string; value: number; payload?: { rawLabel?: string } }[];
  total: number;
  getAction?: (
    label: string,
  ) => { label: string; onClick: () => void } | undefined;
}) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  const rawLabel = payload[0].payload?.rawLabel;
  const action = rawLabel !== undefined ? getAction?.(rawLabel) : undefined;
  const percent = total > 0 ? (value / total) * 100 : 0;
  return (
    <Box
      rounded="md"
      border
      borderColor="bpim-border"
      bg="bpim-surface"
      px={2}
      py={1}
      fontSize="xs"
      shadow
    >
      <Text fontWeight="bold">{name}</Text>
      <Text ml={2} color="bpim-muted">
        {value} ({percent.toFixed(1)}%)
      </Text>
      {action && (
        <Box
          as="button"
          type="button"
          onClick={action.onClick}
          mt={1}
          display="block"
          w="full"
          rounded="md"
          bg="bpim-primary"
          px={2}
          py={1}
          fontSize="xs"
          fontWeight="bold"
          color="white"
          transition="colors"
          _hover={{ bg: "bpim-primary/80" }}
        >
          {action.label}
        </Box>
      )}
    </Box>
  );
};

const DistributionPie = ({
  data,
  getColor,
  label,
  labelColor,
  formatLabel,
  getAction,
}: {
  data: ChartData[];
  getColor: (label: string) => string;
  label: string;
  labelColor: string;
  formatLabel?: (label: string) => string;
  getAction?: (
    label: string,
  ) => { label: string; onClick: () => void } | undefined;
}) => {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const filtered = [...data]
    .reverse()
    .filter((d) => d.count > 0)
    .map((d) => ({
      ...d,
      fill: getColor(d.label),
      label: formatLabel ? formatLabel(d.label) : d.label,
      rawLabel: d.label,
    }));
  return (
    <Flex flex={1} direction="col" align="center" gap={1}>
      <ResponsiveContainer width="100%" height={150}>
        <PieChart>
          <Pie
            data={filtered}
            dataKey="count"
            nameKey="label"
            cx="50%"
            cy="50%"
            innerRadius="40%"
            outerRadius="100%"
            paddingAngle={2}
            startAngle={90}
            endAngle={-270}
          />
          <RechartsTooltip
            content={<PieTooltipContent total={total} getAction={getAction} />}
            // 操作ボタンはクリックで押せるよう、ボタンがある場合はクリックで開く
            trigger={getAction ? "click" : "hover"}
            wrapperStyle={getAction ? { pointerEvents: "auto" } : undefined}
          />
        </PieChart>
      </ResponsiveContainer>
      <Text fontSize="xs" fontWeight="bold" style={{ color: labelColor }}>
        {label}
      </Text>
    </Flex>
  );
};

export default DistributionPie;
