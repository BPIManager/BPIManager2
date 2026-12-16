"use client";

import { AAATableItem } from "@/types/metrics/aaa";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  item: AAATableItem;
}

const TargetSection = ({
  label,
  data,
  colorClass,
  maxScore,
}: {
  label: string;
  data: { exScore: number; targetBpi: number; diff: number };
  colorClass: string;
  maxScore: number;
}) => {
  const targetRate = ((data.exScore / maxScore) * 100).toFixed(1);
  return (
    <Flex direction="col" gap={1}>
      <Flex align="center" justify="between">
        <Text textStyle="label" className={colorClass}>
          {label}
        </Text>
        <Box
          asChild
          h={4}
          px={1}
          textStyle="label"
          tone="default"
          borderStyle="none"
          bg={data.diff >= 0 ? "bpim-primary" : "bpim-danger"}
        >
          <Badge>{data.diff >= 0 ? `+${data.diff}` : data.diff}</Badge>
        </Box>
      </Flex>
      <Grid cols={3} gap={1} textAlign="center">
        <Flex direction="col">
          <Text textStyle="label" tone="muted">
            BPI
          </Text>
          <Text textStyle="bodyStrong" numeric tone="default">
            {data.targetBpi.toFixed(2)}
          </Text>
        </Flex>
        <Flex direction="col" borderX borderColor="bpim-border">
          <Text textStyle="label" tone="muted">
            %
          </Text>
          <Text textStyle="bodyStrong" numeric tone="default">
            {targetRate}%
          </Text>
        </Flex>
        <Flex direction="col">
          <Text textStyle="label" tone="muted">
            EX
          </Text>
          <Text textStyle="bodyStrong" numeric tone="default">
            {data.exScore}
          </Text>
        </Flex>
      </Grid>
    </Flex>
  );
};

const AAATableTooltip = ({ item }: Props) => {
  const { t } = useTranslation();
  const diffChar = item.difficulty.slice(0, 1).toUpperCase();
  const maxScore = item.notes * 2;
  const scoreRate = ((item.user.exScore / maxScore) * 100).toFixed(2);

  return (
    <Flex minW={60} direction="col" gap={3} p={1} tone="default">
      <div>
        <Text as="h4" textStyle="heading">
          {item.title}{" "}
          <Text numeric tone="muted">
            [{diffChar}]
          </Text>
        </Text>
      </div>

      <Box asChild bg="bpim-overlay/60">
        <Separator />
      </Box>

      <Flex direction="col" gap={3}>
        {item.targets.custom && (
          <>
            <TargetSection
              label={t("common.custom")}
              data={item.targets.custom}
              colorClass="text-bpim-primary"
              maxScore={maxScore}
            />
          </>
        )}
        <TargetSection
          label="AAA"
          data={item.targets.aaa}
          colorClass="text-yellow-400"
          maxScore={maxScore}
        />
        <TargetSection
          label="MAX-"
          data={item.targets.maxMinus}
          colorClass="text-bpim-warning"
          maxScore={maxScore}
        />
        <Flex direction="col" gap={2}>
          <Text textStyle="label" tone="primary">
            {t("common.you")}
          </Text>
          <Grid cols={3} gap={1} textAlign="center">
            <Flex direction="col">
              <Text textStyle="label" tone="muted">
                BPI
              </Text>
              <Text textStyle="bodyStrong" numeric tone="primary">
                {item.user.bpi.toFixed(2)}
              </Text>
            </Flex>
            <Flex direction="col" borderX borderColor="bpim-border">
              <Text textStyle="label" tone="muted">
                %
              </Text>
              <Text textStyle="bodyStrong" numeric tone="default">
                {scoreRate}%
              </Text>
            </Flex>
            <Flex direction="col">
              <Text textStyle="label" tone="muted">
                EX
              </Text>
              <Text textStyle="bodyStrong" numeric tone="default">
                {item.user.exScore > 0 ? item.user.exScore : "-"}
              </Text>
            </Flex>
          </Grid>
        </Flex>

        <Box asChild bg="bpim-overlay/60">
          <Separator />
        </Box>
      </Flex>
    </Flex>
  );
};

export default AAATableTooltip;
