import type { RadarCategory } from "@/types/stats/radar";
import { RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
      <DashCard>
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
                    <Text
                      display="inline-block"
                      h={2}
                      w={2}
                      shrink={0}
                      rounded="full"
                      style={{ backgroundColor: color }}
                    />
                    <Text fontSize="xs" fontWeight="bold" style={{ color }}>
                      {cat}
                    </Text>
                    <Text fontSize="2xs" color="bpim-muted">
                      ({songCount}
                      {t("filter.songUnit")})
                    </Text>
                  </Flex>
                  <Flex align="center" gap={3} fontFamily="mono" fontSize="xs">
                    <Text color="bpim-muted">
                      {rank}:{" "}
                      <Text fontWeight="black" color="bpim-text">
                        {arenaTotal !== null ? arenaTotal.toFixed(2) : "-"}
                      </Text>
                    </Text>
                    {user && !userLoading && (
                      <>
                        <Text color="bpim-muted">
                          {t("arenaAnalysis.mine")}:{" "}
                          <Text fontWeight="black" color="bpim-primary">
                            {userTotal !== null ? userTotal.toFixed(2) : "-"}
                          </Text>
                        </Text>
                        {diff !== null && (
                          <Text
                            fontWeight="black"
                            color={diff >= 0 ? "green-400" : "red-400"}
                          >
                            {diff >= 0 ? "+" : ""}
                            {diff.toFixed(2)}
                          </Text>
                        )}
                      </>
                    )}
                  </Flex>
                </Flex>
                <Flex
                  position="relative"
                  h={4}
                  w="full"
                  overflow="hidden"
                  rounded="sm"
                  bg="bpim-surface-2"
                >
                  <Box
                    h="full"
                    rounded="sm"
                    transition="all"
                    style={{
                      width: `${arenaPct}%`,
                      backgroundColor: color,
                      opacity: 0.35,
                    }}
                  />
                  {user && !userLoading && userTotal !== null && (
                    <Box
                      position="absolute"
                      top={0}
                      h="full"
                      rounded="sm"
                      transition="all"
                      style={{
                        width: `${userPct}%`,
                        backgroundColor: color,
                        opacity: 0.85,
                      }}
                    />
                  )}
                </Flex>
              </Flex>
            );
          })}
        </Flex>
        <Flex mt={3} align="center" gap={4} fontSize="2xs" color="bpim-muted">
          <Flex as="span" align="center" gap={1}>
            <Text
              display="inline-block"
              h={2}
              w={4}
              rounded="sm"
              bg="bpim-primary"
              opacity={35}
            />
            {rank} {t("arenaAnalysis.rankAvg")}
          </Flex>
          {user && (
            <Flex as="span" align="center" gap={1}>
              <Text
                display="inline-block"
                h={2}
                w={4}
                rounded="sm"
                bg="bpim-primary"
                opacity={85}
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
