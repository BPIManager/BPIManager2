import {
  PieChart,
  Pie,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import type { ChartData } from "@/types/ui/chart";
import { Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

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
    <div className="rounded-md border border-bpim-border bg-bpim-surface px-2 py-1 text-xs shadow">
      <Text variant="inherit" weight="bold">
        {name}
      </Text>
      <Text variant="inherit" color="muted" marginStart="md">
        {value} ({percent.toFixed(1)}%)
      </Text>
      {action && (
        <Button
          variant="unstyled"
          type="button"
          onClick={action.onClick}
          display="block"
          background="primary"
          textSize="xs"
          foreground="white"
          transition="colors"
          hoverBackground="primary-strong"
          marginTop="xs"
          paddingX="md"
          paddingY="xs"
          fullWidth
          weight="bold"
        >
          {action.label}
        </Button>
      )}
    </div>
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
    <Stack gap="xs" align="center" minWidth="0" grow>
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
      <Text
        style={{ color: labelColor }}
        variant="inherit"
        size="xs"
        weight="bold"
      >
        {label}
      </Text>
    </Stack>
  );
};

export default DistributionPie;
