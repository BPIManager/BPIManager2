import { RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { RivalCategoryStat } from "@/hooks/social/useRivalAnalysis";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex asChild direction="col" gap={4}>
      <DashCard gap={3}>
        <CardHeader
          title={t("arenaAnalysis.categoryComparison")}
          description={<>{t("arenaAnalysis.categoryDesc")}</>}
        />
        <Flex direction="col" gap={3}>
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
                      ({songCount}曲)
                    </Text>
                  </Flex>
                  <Flex align="center" gap={3} textStyle="body" numeric>
                    <Text tone="muted">
                      {t("arenaAnalysis.mine")}:{" "}
                      <Text textStyle="strong" tone="primary">
                        {myTotal !== null ? myTotal.toFixed(2) : "-"}
                      </Text>
                    </Text>
                    <Text tone="muted">
                      {rivalName ?? t("rivals.analysis.rival")}:{" "}
                      <Text textStyle="strong" tone="warning">
                        {rivalTotal !== null ? rivalTotal.toFixed(2) : "-"}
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
                  </Flex>
                </Flex>
                <Swatch
                  display="flex"
                  paint="track"
                  shape="bar"
                  position="relative"
                  h={4}
                  w="full"
                  direction="col"
                  gap={0.5}
                  overflow="hidden"
                >
                  <Swatch
                    position="absolute"
                    top={0}
                    h={2}
                    style={{
                      width: `${myPct}%`,
                      backgroundColor: color,
                      opacity: 0.85,
                    }}
                    paint="data"
                    shape="bar"
                  />
                  <Swatch
                    position="absolute"
                    bottom={0}
                    h={2}
                    style={{
                      width: `${rivalPct}%`,
                      backgroundColor: color,
                      opacity: 0.35,
                    }}
                    paint="data"
                    shape="bar"
                  />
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
              dim="light"
            />
            {t("arenaAnalysis.mine")}
          </Flex>
          <Flex as="span" align="center" gap={1}>
            <Swatch
              display="inline-block"
              h={2}
              w={4}
              paint="primary"
              shape="bar"
              dim="strong"
            />
            {rivalName ?? t("rivals.analysis.rival")}
          </Flex>
        </Flex>
      </DashCard>
    </Flex>
  );
};

export default CategoryBpiComparison;
