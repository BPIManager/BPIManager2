import { Rectangle } from "recharts";

import {
  SKILL_COLOR,
  ChartPoint,
} from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory/types";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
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
    <Surface
      display="flex"
      variant="floating"
      padding="md"
      direction="col"
      gap={2}
      minW={45}
    >
      <Text as="p" textStyle="label" tone="muted">
        {label}
      </Text>
      <Flex direction="col" gap={1}>
        <Flex align="center" justify="between" gap={4}>
          <Text textStyle="bodyStrong" tone="warning">
            {rawLabel}
          </Text>
          <Text textStyle="heading" numeric tone="warning">
            {raw.toFixed(2)}
          </Text>
        </Flex>
        {rawDelta !== 0 && (
          <Flex align="center" justify="between" gap={4}>
            <Text textStyle="caption" tone="muted">
              {rawDeltaLabel}
            </Text>
            <Text
              textStyle="bodyStrong"
              numeric
              tone={rawDelta > 0 ? "success" : "danger"}
            >
              {rawDelta > 0 ? "+" : ""}
              {rawDelta.toFixed(2)}
            </Text>
          </Flex>
        )}
        <Flex align="center" justify="between" gap={4}>
          <Text textStyle="bodyStrong" tone="primary">
            {ratchetedLabel}
          </Text>
          <Text textStyle="heading" numeric tone="primary">
            {ratcheted.toFixed(2)}
          </Text>
        </Flex>
        {gap < 0 && (
          <>
            <Swatch paint="track" shape="square" my={1} h="px" w="full" />
            <Flex align="center" justify="between" gap={4}>
              <Text textStyle="caption" tone="muted">
                gap
              </Text>
              <Text textStyle="bodyStrong" numeric tone="danger">
                {gap.toFixed(2)}
              </Text>
            </Flex>
          </>
        )}
        {skill != null && (
          <>
            <Swatch paint="track" shape="square" my={1} h="px" w="full" />
            <Flex align="center" justify="between" gap={4}>
              <Text textStyle="bodyStrong" style={{ color: SKILL_COLOR }}>
                {skillLabel}
              </Text>
              <Text textStyle="heading" numeric style={{ color: SKILL_COLOR }}>
                {skill.toFixed(3)}
              </Text>
            </Flex>
          </>
        )}
      </Flex>
    </Surface>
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
