import { cn } from "@/lib/utils";
import { RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { RivalCategoryStat } from "@/hooks/social/useRivalAnalysis";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const CategoryBpiComparison = ({
  stats,
  rivalName,
}: {
  stats: RivalCategoryStat[];
  rivalName?: string;
}) => {
  const { t } = useTranslation();
  const maxAbs = Math.max(
    ...stats.flatMap((s) =>
      [s.myTotal, s.rivalTotal]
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
      </Text>
      <Stack gap="lg">
        {stats.map(({ cat, myTotal, rivalTotal, songCount }) => {
          const color = RADAR_COLORS[cat];
          const diff =
            myTotal !== null && rivalTotal !== null
              ? myTotal - rivalTotal
              : null;
          const myPct =
            myTotal !== null
              ? Math.min(100, (Math.abs(myTotal) / maxAbs) * 100)
              : 0;
          const rivalPct =
            rivalTotal !== null
              ? Math.min(100, (Math.abs(rivalTotal) / maxAbs) * 100)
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
                  <Text variant="caption">({songCount}曲)</Text>
                </Inline>
                <Inline
                  textSize="11px"
                  textFamily="mono"
                  gap="lg"
                  align="center"
                >
                  <Text variant="inherit" color="muted">
                    {t("arenaAnalysis.mine")}:{" "}
                    <Text variant="inherit" weight="black" color="primary">
                      {myTotal !== null ? myTotal.toFixed(2) : "-"}
                    </Text>
                  </Text>
                  <Text variant="inherit" color="muted">
                    {rivalName ?? t("rivals.analysis.rival")}:{" "}
                    <Text variant="inherit" weight="black" color="warning">
                      {rivalTotal !== null ? rivalTotal.toFixed(2) : "-"}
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
                </Inline>
              </Inline>
              <Stack
                position="relative"
                height="4"
                overflow="hidden"
                gap="micro"
                fullWidth
                radius="sm"
                surface="raised"
              >
                <div
                  className="absolute top-0 h-2 rounded-t-sm transition-all"
                  style={{
                    width: `${myPct}%`,
                    backgroundColor: color,
                    opacity: 0.85,
                  }}
                />
                <div
                  className="absolute bottom-0 h-2 rounded-b-sm transition-all"
                  style={{
                    width: `${rivalPct}%`,
                    backgroundColor: color,
                    opacity: 0.35,
                  }}
                />
              </Stack>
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
                opacity={85}
                className="h-2 rounded-sm bg-bpim-primary"
              />
              {t("arenaAnalysis.mine")}
            </span>
          </Inline>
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
              {rivalName ?? t("rivals.analysis.rival")}
            </span>
          </Inline>
        </Text>
      </Inline>
    </div>
  );
};

export default CategoryBpiComparison;
