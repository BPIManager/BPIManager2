import { useMemo } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ArenaSongPoint } from "@/hooks/metrics/useArenaAnalysis";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Swatch from "@/components/ui/complex/data/swatch/swatch";

const BpiHistogram = ({
  songs,
  rankColor,
}: {
  songs: ArenaSongPoint[];
  rankColor: string;
}) => {
  const { t } = useTranslation();
  const buckets = useMemo(() => {
    const STEP = 10;
    const MIN = -20;
    const MAX = 110;
    const bins: { label: string; count: number }[] = [];
    for (let lo = MIN; lo < MAX; lo += STEP) {
      const hi = lo + STEP;
      const label = lo === MIN ? `<${hi}` : hi >= MAX ? `${lo}+` : `${lo}`;
      const count = songs.filter(
        (s) =>
          (lo === MIN ? s.bpi < hi : s.bpi >= lo) &&
          (hi >= MAX ? true : s.bpi < hi),
      ).length;
      bins.push({ label, count });
    }
    return bins;
  }, [songs]);

  const maxCount = Math.max(...buckets.map((b) => b.count), 1);

  return (
    <Flex asChild direction="col" gap={4}>
      <DashCard>
        <CardHeader title={t("arenaAnalysis.bpiDistribution")} />
        <Flex h={32} align="end" gap={1}>
          {buckets.map((b) => (
            <Flex key={b.label} flex={1} direction="col" align="center" gap={1}>
              <Text textStyle="label" tone="muted">
                {b.count > 0 ? b.count : ""}
              </Text>
              <Flex
                w="full"
                direction="col"
                justify="end"
                style={{ height: "80px" }}
              >
                <Swatch
                  as="div"
                  paint="data"
                  shape="bar"
                  w="full"
                  style={{
                    height: `${(b.count / maxCount) * 100}%`,
                    backgroundColor: rankColor,
                    opacity: b.count > 0 ? 0.8 : 0.1,
                    minHeight: b.count > 0 ? "2px" : "0",
                  }}
                />
              </Flex>
              <Text whitespace="nowrap" textStyle="caption" tone="muted">
                {b.label}
              </Text>
            </Flex>
          ))}
        </Flex>
      </DashCard>
    </Flex>
  );
};

export default BpiHistogram;
