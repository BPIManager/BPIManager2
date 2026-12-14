import { useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Switch } from "@/components/ui/switch";
import HelpTooltip from "@/components/ui/help-tooltip";
import { cn } from "@/lib/utils";
import RadarSectionChart from "@/components/ui/complex/chart/bpi-radar";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { clickableProps } from "@/utils/common/clickableProps";
import { relativeRadarDomain, toRelativeBpi } from "@/lib/radar/relative";
import type { RadarCategory } from "@/types/stats/radar";
import type { RadarGrowthSnapshot } from "@/types/logs/radarGrowth";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Grid, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
  const { t } = useTranslation();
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

  return (
    <DashboardCard>
      <Inline gap="md" wrap align="center" justify="between" marginBottom="xl">
        <Inline gap="comfortable" align="center">
          <Text as="h3" variant="section-eyebrow">
            {t("logs.detail.radarGrowth")}
          </Text>
          <HelpTooltip>{t("logs.detail.radarGrowth.mode.help")}</HelpTooltip>
        </Inline>
        <Inline gapX="xl" gapY="md" wrap align="center">
          <Inline asChild gap="md" align="center">
            <Text as="label" variant="inherit" cursor="pointer">
              <Text
                variant="inherit"
                as="span"
                className={cn(
                  "whitespace-nowrap text-xs font-bold",
                  !isRelative ? "text-bpim-text" : "text-bpim-subtle",
                )}
              >
                {t("logs.detail.radarGrowth.mode.absolute")}
              </Text>
              <Switch checked={isRelative} onCheckedChange={setIsRelative} />
              <Text
                variant="inherit"
                as="span"
                className={cn(
                  "whitespace-nowrap text-xs font-bold",
                  isRelative ? "text-bpim-text" : "text-bpim-subtle",
                )}
              >
                {t("logs.detail.radarGrowth.mode.relative")}
              </Text>
            </Text>
          </Inline>
          <Inline gap="sm" align="center">
            <div className="h-2.5 w-2.5 rounded-full bg-bpim-warning" />
            <Text variant="inherit" size="xs" weight="bold" color="warning">
              {t("logs.detail.radarGrowth.before")}
            </Text>
          </Inline>
          <Inline gap="sm" align="center">
            <div className="h-2.5 w-2.5 rounded-full bg-bpim-primary" />
            <Text variant="inherit" size="xs" weight="bold" color="primary">
              {t("logs.detail.radarGrowth.after")}
            </Text>
          </Inline>
        </Inline>
      </Inline>

      <Grid gap="4xl" align="center" columns={1} mdColumns={2}>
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
        <Stack gap="md">
          {sorted.map((c) => {
            const style = getBpiColorStyle(c.after);
            return (
              <div
                key={c.category}
                {...clickableProps(() =>
                  (onOpenList ?? onOpenSongs)(c.category),
                )}
                title={
                  onOpenList ? t("logs.detail.radarGrowth.openList") : undefined
                }
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-md border border-bpim-border bg-bpim-surface-2/60 p-2.5 transition-all duration-200",
                  "hover:translate-x-1 hover:bg-bpim-overlay",
                )}
              >
                <Text variant="strong-small">{c.category}</Text>
                <Inline gap="md" align="center">
                  <Text variant="supporting" family="mono">
                    {c.before.toFixed(2)}
                  </Text>
                  <Text variant="inherit" size="xs" color="subtle">
                    →
                  </Text>
                  <Inline
                    asChild
                    inline
                    align="center"
                    justify="center"
                    radius="sm"
                    border="default"
                    paddingX="md"
                    paddingY="micro"
                  >
                    <Text
                      minWidth="16"
                      style={{
                        borderColor: style.bg,
                        backgroundColor: `${style.bg}15`,
                      }}
                      as="div"
                      variant="strong"
                      family="mono"
                    >
                      {c.after.toFixed(2)}
                    </Text>
                  </Inline>
                  {onOpenList && (
                    <Button
                      variant="unstyled"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenSongs(c.category);
                      }}
                      onKeyDown={(e) => e.stopPropagation()}
                      aria-label={t("logs.detail.radarGrowth.openSongs")}
                      title={t("logs.detail.radarGrowth.openSongs")}
                      foreground="muted"
                      transition="colors"
                      hoverBackground="overlay-base"
                      hoverForeground="text"
                      order="last"
                      padding="xs"
                    >
                      <TrendingUp className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Text
                    variant="inherit"
                    as="span"
                    className={cn(
                      "min-w-14 text-right font-mono text-xs font-bold",
                      c.diff > 0 && "text-bpim-success",
                      c.diff < 0 && "text-bpim-danger",
                      c.diff === 0 && "text-bpim-subtle",
                    )}
                  >
                    {formatDiff(c.diff, 2)}
                  </Text>
                </Inline>
              </div>
            );
          })}
        </Stack>
      </Grid>
    </DashboardCard>
  );
};

export default LogRadarGrowthCard;
