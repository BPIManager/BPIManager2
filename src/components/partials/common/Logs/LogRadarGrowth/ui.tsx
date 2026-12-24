import { useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Switch } from "@/components/ui/switch";
import RadarSectionChart from "@/components/partials/common/DashBoard/Radar";
import { useTranslation } from "@/hooks/common/useTranslation";
import { clickableProps } from "@/utils/common/clickableProps";
import { relativeRadarDomain, toRelativeBpi } from "@/lib/radar/relative";
import type { RadarCategory } from "@/types/stats/radar";
import type { RadarGrowthSnapshot } from "@/types/logs/radarGrowth";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import ReachBar from "@/components/ui/complex/data/reach-bar/reach-bar";
import { segmentUnit } from "@/utils/chart/segmentUnit";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const formatDiff = (diff: number, digits: number) =>
  `${diff > 0 ? "+" : ""}${diff.toFixed(digits)}`;

const LogRadarGrowthCard = ({
  data,
  onOpenSongs,
  onOpenList,
}: {
  data: RadarGrowthSnapshot;
  /** 更新曲と総合BPIへの影響のモーダルを開く */
  onOpenSongs: (category: RadarCategory) => void;
  /** 指定時、行クリックで更新楽曲タブ（カテゴリで絞り込み）へ遷移する */
  onOpenList?: (category: RadarCategory) => void;
}) => {
  const { t, tFormat } = useTranslation();
  // 相対評価（更新前=1.00）はレーダーの描画だけに適用し、右側の数値は常に絶対値（BPI）を出す
  const [isRelative, setIsRelative] = useState(true);
  const digits = isRelative ? 3 : 2;

  const sorted = useMemo(
    () => [...data.categories].sort((a, b) => b.after - a.after),
    [data],
  );
  const chartBefore = Object.fromEntries(
    data.categories.map((c) => [c.category, isRelative ? 1 : c.before]),
  );
  const chartAfter = Object.fromEntries(
    data.categories.map((c) => [
      c.category,
      isRelative ? toRelativeBpi(c.before, c.after) : c.after,
    ]),
  );
  const domain = useMemo(
    () =>
      isRelative
        ? relativeRadarDomain(
            data.categories.map((c) => toRelativeBpi(c.before, c.after)),
          )
        : undefined,
    [isRelative, data],
  );

  const grown = data.categories.filter((c) => c.diff > 0);
  const most = data.categories.reduce((a, b) => (b.diff > a.diff ? b : a));
  const maxGain = Math.max(most.diff, 0.01);
  // segmentUnit は整数用のため、0.01 刻みの伸びを 100 倍して選ぶ
  const gainPerBlock = segmentUnit(Math.round(maxGain * 100)) / 100;

  return (
    <DashCard hue="radar" gap={3}>
      <CardLead
        title={t("logs.detail.radarGrowth")}
        help={t("logs.detail.radarGrowth.mode.help")}
        description={tFormat("logs.detail.radarGrowth.scale", {
          unit: gainPerBlock,
        })}
        figure={{
          value: formatDiff(most.diff, 2),
          label: most.category,
          sub: t("logs.detail.radarGrowth.most"),
          aside: [
            {
              label: t("logs.detail.radarGrowth.grown"),
              value: `${grown.length}/${data.categories.length}`,
            },
          ],
        }}
      />

      <Flex wrap="wrap" align="center" justify="between" gapX={4} gapY={2}>
        <Flex as="label" cursor="pointer" align="center" gap={2}>
          <Text
            whitespace="nowrap"
            textStyle="bodyStrong"
            tone={!isRelative ? "default" : "subtle"}
          >
            {t("logs.detail.radarGrowth.mode.absolute")}
          </Text>
          <Switch checked={isRelative} onCheckedChange={setIsRelative} />
          <Text
            whitespace="nowrap"
            textStyle="bodyStrong"
            tone={isRelative ? "default" : "subtle"}
          >
            {t("logs.detail.radarGrowth.mode.relative")}
          </Text>
        </Flex>
        <Flex align="center" gap={3}>
          <Flex align="center" gap={1.5}>
            <Swatch paint="warning" h={2.5} w={2.5} />
            <Text textStyle="bodyStrong" tone="warning">
              {t("logs.detail.radarGrowth.before")}
            </Text>
          </Flex>
          <Flex align="center" gap={1.5}>
            <Swatch paint="primary" h={2.5} w={2.5} />
            <Text textStyle="bodyStrong" tone="primary">
              {t("logs.detail.radarGrowth.after")}
            </Text>
          </Flex>
        </Flex>
      </Flex>

      <Grid cols={{ base: 1, md: 2 }} align="center" gap={8}>
        <RadarSectionChart
          data={chartAfter}
          rivalData={chartBefore}
          domain={domain}
          labels={{
            me: t("logs.detail.radarGrowth.after"),
            rival: t("logs.detail.radarGrowth.before"),
            growth: true,
            digits,
          }}
        />
        <Flex direction="col" gap={2}>
          {sorted.map((c) => (
            <Surface
              key={c.category}
              {...clickableProps(() => (onOpenList ?? onOpenSongs)(c.category))}
              title={
                onOpenList ? t("logs.detail.radarGrowth.openList") : undefined
              }
              cursor="pointer"
              direction="col"
              gap={1}
              variant="ghost"
              padding="xs"
              interactive
              display="flex"
            >
              <Flex align="center" justify="between" gap={2}>
                <Text textStyle="bodyStrong" tone="muted">
                  {c.category}
                </Text>
                <Flex align="baseline" gap={3} numeric>
                  <Text textStyle="body" tone="muted">
                    {c.after.toFixed(2)}
                  </Text>
                  <Text
                    minW={14}
                    textAlign="right"
                    textStyle="title"
                    tone={
                      c.diff === 0
                        ? "subtle"
                        : c.diff < 0
                          ? "danger"
                          : "default"
                    }
                  >
                    {formatDiff(c.diff, 2)}
                  </Text>
                  {onOpenList && (
                    <Surface
                      variant="ghost"
                      padding="xs"
                      interactive
                      hoverTone="default"
                      as="button"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenSongs(c.category);
                      }}
                      onKeyDown={(e) => e.stopPropagation()}
                      aria-label={t("logs.detail.radarGrowth.openSongs")}
                      title={t("logs.detail.radarGrowth.openSongs")}
                      tone="muted"
                    >
                      <Box as={TrendingUp} h={3.5} w={3.5} />
                    </Surface>
                  )}
                </Flex>
              </Flex>
              <Swatch paint="track" shape="square" h={3} w="full">
                {c.diff > 0 && (
                  <ReachBar
                    percent={(c.diff / maxGain) * 100}
                    segment={(gainPerBlock / maxGain) * 100}
                    color="hsl(var(--bpim-primary))"
                  />
                )}
              </Swatch>
            </Surface>
          ))}
        </Flex>
      </Grid>
    </DashCard>
  );
};

export default LogRadarGrowthCard;
