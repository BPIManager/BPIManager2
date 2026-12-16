import type { RadarCategory } from "@/types/stats/radar";
import { RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

type CategoryBpiStat = {
  cat: RadarCategory;
  arenaTotal: number | null;
  userTotal: number | null;
  songCount: number;
};

const CategoryBpiComparison = ({
  stats,
  rank,
  user,
  userLoading,
}: {
  stats: CategoryBpiStat[];
  rank: string;
  user: { userId: string } | null | undefined;
  userLoading: boolean;
}) => {
  const { t } = useTranslation();
  const maxAbs = Math.max(
    ...stats.flatMap((s) =>
      [s.arenaTotal, s.userTotal]
        .filter((v): v is number => v !== null)
        .map(Math.abs),
    ),
    1,
  );

  return (
    <Flex asChild direction="col" gap={4}>
      <DashCard gap={3}>
        <CardHeader
          title={t("arenaAnalysis.categoryComparison")}
          description={
            <>
              {t("arenaAnalysis.categoryDesc")}
              {!user && t("arenaAnalysis.loginForMine")}
              {user && userLoading && t("arenaAnalysis.loading")}
            </>
          }
        />
        <Flex direction="col" gap={3}>
          {stats.map(({ cat, arenaTotal, userTotal, songCount }) => {
            const color = RADAR_COLORS[cat];
            const diff =
              arenaTotal !== null && userTotal !== null
                ? userTotal - arenaTotal
                : null;
            const arenaPct =
              arenaTotal !== null
                ? Math.min(100, (Math.abs(arenaTotal) / maxAbs) * 100)
                : 0;
            const userPct =
              userTotal !== null
                ? Math.min(100, (Math.abs(userTotal) / maxAbs) * 100)
                : 0;

            return (
              <Flex key={cat} direction="col" gap={1}>
                <Flex align="center" justify="between" gap={2}>
                  <Flex align="center" gap={2}>
                    <Swatch
                      paint="data"
                      display="inline-block"
                      h={2}
                      w={2}
                      shrink={0}
                      style={{ backgroundColor: color }}
                    />
                    <Text textStyle="bodyStrong" style={{ color }}>
                      {cat}
                    </Text>
                    <Text textStyle="caption" tone="muted">
                      ({songCount}
                      {t("filter.songUnit")})
                    </Text>
                  </Flex>
                  <Flex align="center" gap={3} textStyle="body" numeric>
                    <Text tone="muted">
                      {rank}:{" "}
                      <Text textStyle="strong" tone="default">
                        {arenaTotal !== null ? arenaTotal.toFixed(2) : "-"}
                      </Text>
                    </Text>
                    {user && !userLoading && (
                      <>
                        <Text tone="muted">
                          {t("arenaAnalysis.mine")}:{" "}
                          <Text textStyle="strong" tone="primary">
                            {userTotal !== null ? userTotal.toFixed(2) : "-"}
                          </Text>
                        </Text>
                        {diff !== null && (
                          <Text
                            textStyle="strong"
                            tone={diff >= 0 ? "success" : "danger"}
                          >
                            {diff >= 0 ? "+" : ""}
                            {diff.toFixed(2)}
                          </Text>
                        )}
                      </>
                    )}
                  </Flex>
                </Flex>
                <Swatch
                  display="flex"
                  paint="track"
                  shape="bar"
                  position="relative"
                  h={4}
                  w="full"
                  overflow="hidden"
                >
                  <Swatch
                    h="full"
                    style={{
                      width: `${arenaPct}%`,
                      backgroundColor: color,
                      opacity: 0.35,
                    }}
                    paint="data"
                    shape="bar"
                  />
                  {user && !userLoading && userTotal !== null && (
                    <Swatch
                      position="absolute"
                      top={0}
                      h="full"
                      style={{
                        width: `${userPct}%`,
                        backgroundColor: color,
                        opacity: 0.85,
                      }}
                      paint="data"
                      shape="bar"
                    />
                  )}
                </Swatch>
              </Flex>
            );
          })}
        </Flex>
        <Flex align="center" gap={4} textStyle="caption" tone="muted">
          <Flex as="span" align="center" gap={1}>
            <Swatch
              display="inline-block"
              h={2}
              w={4}
              paint="primary"
              shape="bar"
              dim="strong"
            />
            {rank} {t("arenaAnalysis.rankAvg")}
          </Flex>
          {user && (
            <Flex as="span" align="center" gap={1}>
              <Swatch
                display="inline-block"
                h={2}
                w={4}
                paint="primary"
                shape="bar"
                dim="light"
              />
              {t("arenaAnalysis.mine")}
            </Flex>
          )}
        </Flex>
      </DashCard>
    </Flex>
  );
};

export default CategoryBpiComparison;
