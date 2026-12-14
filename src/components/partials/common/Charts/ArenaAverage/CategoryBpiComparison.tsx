import { cn } from "@/lib/utils";
import type { RadarCategory } from "@/types/stats/radar";
import { RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <div className="rounded-xl border border-bpim-border bg-bpim-bg p-5 shadow-sm">
      <Text
        variant="inherit"
        as="h3"
        size="10px"
        weight="black"
        color="muted"
        tracking="widest"
        transform="uppercase"
        marginBottom="xs"
      >
        {t("arenaAnalysis.categoryComparison")}
      </Text>
      <Text as="p" variant="caption" marginBottom="xl">
        {t("arenaAnalysis.categoryDesc")}
        {!user && t("arenaAnalysis.loginForMine")}
        {user && userLoading && t("arenaAnalysis.loading")}
      </Text>
      <Stack gap="lg">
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
            <Stack key={cat} gap="xs">
              <Inline gap="md" align="center" justify="between">
                <Inline gap="md" align="center">
                  <Text
                    variant="inherit"
                    as="span"
                    display="inline-block"
                    noShrink
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <Text
                    style={{ color }}
                    variant="inherit"
                    size="xs"
                    weight="bold"
                  >
                    {cat}
                  </Text>
                  <Text variant="caption">
                    ({songCount}
                    {t("filter.songUnit")})
                  </Text>
                </Inline>
                <Inline
                  textSize="11px"
                  textFamily="mono"
                  gap="lg"
                  align="center"
                >
                  <Text variant="inherit" color="muted">
                    {rank}:{" "}
                    <Text variant="inherit" weight="black" color="text">
                      {arenaTotal !== null ? arenaTotal.toFixed(2) : "-"}
                    </Text>
                  </Text>
                  {user && !userLoading && (
                    <>
                      <Text variant="inherit" color="muted">
                        {t("arenaAnalysis.mine")}:{" "}
                        <Text variant="inherit" weight="black" color="primary">
                          {userTotal !== null ? userTotal.toFixed(2) : "-"}
                        </Text>
                      </Text>
                      {diff !== null && (
                        <Text
                          variant="inherit"
                          as="span"
                          className={cn(
                            "font-black",
                            diff >= 0 ? "text-green-400" : "text-red-400",
                          )}
                        >
                          {diff >= 0 ? "+" : ""}
                          {diff.toFixed(2)}
                        </Text>
                      )}
                    </>
                  )}
                </Inline>
              </Inline>
              <Inline
                position="relative"
                height="4"
                overflow="hidden"
                gap="none"
                align="stretch"
                fullWidth
                radius="sm"
                surface="raised"
              >
                <div
                  className="h-full rounded-sm transition-all"
                  style={{
                    width: `${arenaPct}%`,
                    backgroundColor: color,
                    opacity: 0.35,
                  }}
                />
                {user && !userLoading && userTotal !== null && (
                  <div
                    className="absolute top-0 h-full rounded-sm transition-all"
                    style={{
                      width: `${userPct}%`,
                      backgroundColor: color,
                      opacity: 0.85,
                    }}
                  />
                )}
              </Inline>
            </Stack>
          );
        })}
      </Stack>
      <Inline asChild align="center" gap="xl">
        <Text as="div" variant="caption" marginTop="lg">
          <Inline asChild gap="xs" align="center">
            <span>
              <Text
                as="span"
                variant="inherit"
                display="inline-block"
                width="4"
                opacity={35}
                className="h-2 rounded-sm bg-bpim-primary"
              />
              {rank} {t("arenaAnalysis.rankAvg")}
            </span>
          </Inline>
          {user && (
            <Inline asChild gap="xs" align="center">
              <span>
                <Text
                  as="span"
                  variant="inherit"
                  display="inline-block"
                  width="4"
                  opacity={85}
                  className="h-2 rounded-sm bg-bpim-primary"
                />
                {t("arenaAnalysis.mine")}
              </span>
            </Inline>
          )}
        </Text>
      </Inline>
    </div>
  );
};

export default CategoryBpiComparison;
