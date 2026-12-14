"use client";

import { AAATableItem } from "@/types/metrics/aaa";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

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
    <Stack gap="xs">
      <Inline gap="none" align="center" justify="between">
        <Text
          variant="inherit"
          as="span"
          className={cn(
            "text-[10px] font-black uppercase tracking-wider",
            colorClass,
          )}
        >
          {label}
        </Text>
        <Badge
          className={cn(
            "h-4 px-1 text-[10px] font-bold border-none",
            data.diff >= 0
              ? "bg-bpim-primary text-bpim-text"
              : "bg-bpim-danger text-bpim-text",
          )}
        >
          {data.diff >= 0 ? `+${data.diff}` : data.diff}
        </Badge>
      </Inline>
      <Grid gap="xs" columns={3} textAlign="center">
        <Stack gap="none">
          <Text
            variant="inherit"
            size="9px"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            BPI
          </Text>
          <Text variant="strong-small" family="mono">
            {data.targetBpi.toFixed(2)}
          </Text>
        </Stack>
        <Stack borderSide="x" gap="none" border="default">
          <Text
            variant="inherit"
            size="9px"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            %
          </Text>
          <Text variant="strong-small" family="mono">
            {targetRate}%
          </Text>
        </Stack>
        <Stack gap="none">
          <Text
            variant="inherit"
            size="9px"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            EX
          </Text>
          <Text variant="strong-small" family="mono">
            {data.exScore}
          </Text>
        </Stack>
      </Grid>
    </Stack>
  );
};

const AAATableTooltip = ({ item }: Props) => {
  const { t } = useTranslation();
  const diffChar = item.difficulty.slice(0, 1).toUpperCase();
  const maxScore = item.notes * 2;
  const scoreRate = ((item.user.exScore / maxScore) * 100).toFixed(2);

  return (
    <Stack minWidth="60" foreground="text" gap="lg" padding="xs">
      <div>
        <Text
          variant="inherit"
          as="h4"
          size="sm"
          weight="black"
          leading="tight"
          tracking="tight"
        >
          {item.title}{" "}
          <Text variant="inherit" color="muted" family="mono">
            [{diffChar}]
          </Text>
        </Text>
      </div>

      <Separator className="bg-bpim-overlay/60" />

      <Stack gap="lg">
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
        <Stack gap="md">
          <Text
            variant="inherit"
            size="10px"
            weight="black"
            color="primary"
            tracking="widest"
            transform="uppercase"
          >
            {t("common.you")}
          </Text>
          <Grid gap="xs" columns={3} textAlign="center">
            <Stack gap="none">
              <Text
                variant="inherit"
                size="9px"
                weight="bold"
                color="muted"
                transform="uppercase"
              >
                BPI
              </Text>
              <Text
                variant="inherit"
                size="xs"
                weight="black"
                color="primary"
                family="mono"
              >
                {item.user.bpi.toFixed(2)}
              </Text>
            </Stack>
            <Stack borderSide="x" gap="none" border="default">
              <Text
                variant="inherit"
                size="9px"
                weight="bold"
                color="muted"
                transform="uppercase"
              >
                %
              </Text>
              <Text
                variant="inherit"
                size="xs"
                weight="black"
                color="text"
                family="mono"
              >
                {scoreRate}%
              </Text>
            </Stack>
            <Stack gap="none">
              <Text
                variant="inherit"
                size="9px"
                weight="bold"
                color="muted"
                transform="uppercase"
              >
                EX
              </Text>
              <Text
                variant="inherit"
                size="xs"
                weight="black"
                color="text"
                family="mono"
              >
                {item.user.exScore > 0 ? item.user.exScore : "-"}
              </Text>
            </Stack>
          </Grid>
        </Stack>

        <Separator className="bg-bpim-overlay/60" />
      </Stack>
    </Stack>
  );
};

export default AAATableTooltip;
