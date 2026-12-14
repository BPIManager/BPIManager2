import { useMemo } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ArenaSongPoint } from "@/hooks/metrics/useArenaAnalysis";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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
    <div className="rounded-xl border border-bpim-border bg-bpim-bg p-5 shadow-sm">
      <Text
        variant="inherit"
        as="h3"
        size="10px"
        weight="black"
        color="muted"
        tracking="widest"
        transform="uppercase"
        marginBottom="xl"
      >
        {t("arenaAnalysis.bpiDistribution")}
      </Text>
      <Inline height="32" gap="xs" align="end">
        {buckets.map((b) => (
          <Stack key={b.label} gap="xs" align="center" grow>
            <Text variant="inherit" size="9px" weight="bold" color="muted">
              {b.count > 0 ? b.count : ""}
            </Text>
            <Stack
              style={{ height: "80px" }}
              gap="none"
              justify="end"
              fullWidth
            >
              <div
                className="w-full rounded-t-sm transition-all"
                style={{
                  height: `${(b.count / maxCount) * 100}%`,
                  backgroundColor: rankColor,
                  opacity: b.count > 0 ? 0.8 : 0.1,
                  minHeight: b.count > 0 ? "2px" : "0",
                }}
              />
            </Stack>
            <Text wrap="nowrap" variant="inherit" size="8px" color="muted">
              {b.label}
            </Text>
          </Stack>
        ))}
      </Inline>
    </div>
  );
};

export default BpiHistogram;
