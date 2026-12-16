import { Rectangle } from "recharts";

import {
  SKILL_COLOR,
  ChartPoint,
} from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory/types";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Box
      minW={45}
      rounded="md"
      border
      borderColor="bpim-border"
      bg="bpim-surface"
      p={3}
      shadow="xl"
    >
      <Text as="p" mb={2} fontSize="2xs" fontWeight="bold" color="bpim-muted">
        {label}
      </Text>
      <Flex direction="col" gap={1}>
        <Flex align="center" justify="between" gap={4}>
          <Text fontSize="xs" fontWeight="bold" color="bpim-warning">
            {rawLabel}
          </Text>
          <Text
            fontFamily="mono"
            fontSize="sm"
            fontWeight="bold"
            color="bpim-warning"
          >
            {raw.toFixed(2)}
          </Text>
        </Flex>
        {rawDelta !== 0 && (
          <Flex align="center" justify="between" gap={4}>
            <Text fontSize="2xs" color="bpim-muted">
              {rawDeltaLabel}
            </Text>
            <Text
              fontFamily="mono"
              fontSize="xs"
              fontWeight="bold"
              color={rawDelta > 0 ? "bpim-success" : "bpim-danger"}
            >
              {rawDelta > 0 ? "+" : ""}
              {rawDelta.toFixed(2)}
            </Text>
          </Flex>
        )}
        <Flex align="center" justify="between" gap={4}>
          <Text fontSize="xs" fontWeight="bold" color="bpim-primary">
            {ratchetedLabel}
          </Text>
          <Text
            fontFamily="mono"
            fontSize="sm"
            fontWeight="bold"
            color="bpim-primary"
          >
            {ratcheted.toFixed(2)}
          </Text>
        </Flex>
        {gap < 0 && (
          <>
            <Box my={1} h="px" w="full" bg="bpim-overlay/60" />
            <Flex align="center" justify="between" gap={4}>
              <Text fontSize="2xs" color="bpim-muted">
                gap
              </Text>
              <Text
                fontFamily="mono"
                fontSize="xs"
                fontWeight="bold"
                color="bpim-danger"
              >
                {gap.toFixed(2)}
              </Text>
            </Flex>
          </>
        )}
        {skill != null && (
          <>
            <Box my={1} h="px" w="full" bg="bpim-overlay/60" />
            <Flex align="center" justify="between" gap={4}>
              <Text
                fontSize="xs"
                fontWeight="bold"
                style={{ color: SKILL_COLOR }}
              >
                {skillLabel}
              </Text>
              <Text
                fontFamily="mono"
                fontSize="sm"
                fontWeight="bold"
                style={{ color: SKILL_COLOR }}
              >
                {skill.toFixed(3)}
              </Text>
            </Flex>
          </>
        )}
      </Flex>
    </Box>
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
