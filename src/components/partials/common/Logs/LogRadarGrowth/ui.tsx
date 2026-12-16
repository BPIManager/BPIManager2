import { useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Switch } from "@/components/ui/switch";
import RadarSectionChart from "@/components/partials/common/DashBoard/Radar";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { clickableProps } from "@/utils/common/clickableProps";
import { relativeRadarDomain, toRelativeBpi } from "@/lib/radar/relative";
import type { RadarCategory } from "@/types/stats/radar";
import type { RadarGrowthSnapshot } from "@/types/logs/radarGrowth";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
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
    <DashCard>
      <Box asChild mb={4}>
        <CardHeader
          title={t("logs.detail.radarGrowth")}
          help={t("logs.detail.radarGrowth.mode.help")}
          actions={
            <Flex wrap="wrap" align="center" gapX={4} gapY={2}>
              <Flex as="label" cursor="pointer" align="center" gap={2}>
                <Text
                  whitespace="nowrap"
                  fontSize="xs"
                  fontWeight="bold"
                  color={!isRelative ? "bpim-text" : "bpim-subtle"}
                >
                  {t("logs.detail.radarGrowth.mode.absolute")}
                </Text>
                <Switch checked={isRelative} onCheckedChange={setIsRelative} />
                <Text
                  whitespace="nowrap"
                  fontSize="xs"
                  fontWeight="bold"
                  color={isRelative ? "bpim-text" : "bpim-subtle"}
                >
                  {t("logs.detail.radarGrowth.mode.relative")}
                </Text>
              </Flex>
              <Flex align="center" gap={1.5}>
                <Box h={2.5} w={2.5} rounded="full" bg="bpim-warning" />
                <Text fontSize="xs" fontWeight="bold" color="bpim-warning">
                  {t("logs.detail.radarGrowth.before")}
                </Text>
              </Flex>
              <Flex align="center" gap={1.5}>
                <Box h={2.5} w={2.5} rounded="full" bg="bpim-primary" />
                <Text fontSize="xs" fontWeight="bold" color="bpim-primary">
                  {t("logs.detail.radarGrowth.after")}
                </Text>
              </Flex>
            </Flex>
          }
        />
      </Box>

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
          {sorted.map((c) => {
            const style = getBpiColorStyle(c.after);
            return (
              <Flex
                key={c.category}
                {...clickableProps(() =>
                  (onOpenList ?? onOpenSongs)(c.category),
                )}
                title={
                  onOpenList ? t("logs.detail.radarGrowth.openList") : undefined
                }
                cursor="pointer"
                align="center"
                justify="between"
                rounded="md"
                border
                borderColor="bpim-border"
                bg="bpim-surface-2/60"
                p={2.5}
                transition="all"
                duration={200}
                _hover={{ translateX: 1, bg: "bpim-overlay" }}
              >
                <Text fontSize="xs" fontWeight="bold" color="bpim-text">
                  {c.category}
                </Text>
                <Flex align="center" gap={2}>
                  <Text fontFamily="mono" fontSize="xs" color="bpim-muted">
                    {c.before.toFixed(2)}
                  </Text>
                  <Text fontSize="xs" color="bpim-subtle">
                    →
                  </Text>
                  <Flex
                    inline
                    minW={16}
                    align="center"
                    justify="center"
                    rounded="sm"
                    border
                    px={2}
                    py={0.5}
                    fontFamily="mono"
                    fontSize="sm"
                    fontWeight="bold"
                    color="bpim-text"
                    style={{
                      borderColor: style.bg,
                      backgroundColor: `${style.bg}15`,
                    }}
                  >
                    {c.after.toFixed(2)}
                  </Flex>
                  {onOpenList && (
                    <Box
                      as="button"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenSongs(c.category);
                      }}
                      onKeyDown={(e) => e.stopPropagation()}
                      aria-label={t("logs.detail.radarGrowth.openSongs")}
                      title={t("logs.detail.radarGrowth.openSongs")}
                      order="last"
                      rounded="md"
                      p={1}
                      color="bpim-muted"
                      transition="colors"
                      _hover={{ bg: "bpim-overlay", color: "bpim-text" }}
                    >
                      <Box as={TrendingUp} h={3.5} w={3.5} />
                    </Box>
                  )}
                  <Text
                    minW={14}
                    textAlign="right"
                    fontFamily="mono"
                    fontSize="xs"
                    fontWeight="bold"
                    color={
                      c.diff === 0
                        ? "bpim-subtle"
                        : c.diff < 0
                          ? "bpim-danger"
                          : c.diff > 0
                            ? "bpim-success"
                            : undefined
                    }
                  >
                    {formatDiff(c.diff, 2)}
                  </Text>
                </Flex>
              </Flex>
            );
          })}
        </Flex>
      </Grid>
    </DashCard>
  );
};

export default LogRadarGrowthCard;
